from fastapi import APIRouter, Depends

from app.core.security import verify_backend_key
from app.schemas.analysis import SimulateRequest, SimulationResponse
from app.simulator.scenario_generator import run_simulation

router = APIRouter(tags=["Simulator"])


@router.post("/simulate", response_model=SimulationResponse, dependencies=[Depends(verify_backend_key)])
async def simulate_scenario(payload: SimulateRequest) -> SimulationResponse:
    return run_simulation(payload)
