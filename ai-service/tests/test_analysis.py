from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


ECOMMERCE_SAMPLE = (
    "Build a modern e-commerce website quickly with user login and product management. "
    "Customers should be able to purchase products."
)


def test_health_endpoint():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_ecommerce_requirement_classification_and_evidence():
    resp = client.post("/analyze", json={"text": ECOMMERCE_SAMPLE, "useLlm": False})
    assert resp.status_code == 200
    data = resp.json()

    assert data["projectDomain"] == "ecommerce"
    assert data["analysisSource"] == "rule-based-fallback"

    confirmed_titles = " ".join(r["title"].lower() for r in data["confirmedRequirements"])
    assert "e-commerce" in confirmed_titles
    assert "login" in confirmed_titles
    assert "product management" in confirmed_titles
    assert "purchasing" in confirmed_titles

    # Every confirmed requirement must carry supporting evidence from the message
    for req in data["confirmedRequirements"]:
        assert req["evidence"], f"Missing evidence for {req['title']}"

    # Unclear must detect 'modern' and 'quickly'
    vague_terms = {v["term"].lower() for v in data["vagueTerms"]}
    assert "modern" in vague_terms
    assert "quickly" in vague_terms

    # Missing must include pages, payment gateway, delivery, deadline, acceptance criteria
    missing_titles = " ".join(r["title"].lower() for r in data["missingRequirements"])
    assert "pages" in missing_titles
    assert "payment gateway" in missing_titles
    assert "delivery" in missing_titles
    assert "deadline" in missing_titles
    assert "acceptance criteria" in missing_titles

    # Domino chains, dependency graph, and smart questions populated
    assert len(data["dominoChains"]) >= 3
    assert len(data["dependencyGraph"]["edges"]) >= 2
    assert len(data["smartQuestions"]) >= 4
    assert 0 <= data["completeness"]["score"] <= 100


def test_contradiction_detection():
    text = (
        "Website should be accessible only to registered users. "
        "Visitors should be able to browse all pages without logging in."
    )
    resp = client.post("/analyze", json={"text": text, "useLlm": False})
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["contradictions"]) >= 1
    assert "registered users" in data["contradictions"][0]["statementA"].lower()
    assert "without logging in" in data["contradictions"][0]["statementB"].lower()


def test_what_if_simulator():
    resp = client.post(
        "/simulate",
        json={
            "originalText": ECOMMERCE_SAMPLE,
            "projectDomain": "ecommerce",
            "requirements": [
                {"title": "Customer purchasing capability", "category": "Checkout & Payments"}
            ],
            "dependencies": [],
            "scenarioName": "Scenario A: Online payment only",
            "changedDecision": "Support online payment via Stripe only",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["scenarioName"] == "Scenario A: Online payment only"
    assert len(data["newDependencies"]) >= 1
    assert len(data["additionalTasks"]) >= 1
    assert len(data["testingImpact"]) >= 1
