import asyncio
from fastapi import APIRouter, WebSocket
from pydantic import BaseModel
from src.ml.model import MarketIntelligenceEngine
from src.ml.data_engine import OrderBookSimulator

router = APIRouter()

market = OrderBookSimulator()
ai_engine = MarketIntelligenceEngine()
ai_engine.train_baseline()

class TradePayload(BaseModel):
    action: str
    amount: float

@router.post("/api/action/trade")
async def execute_trade(payload: TradePayload):
    success, message = market.execute_user_order(payload.action, payload.amount)
    return {"success": success, "message": message}

@router.post("/api/action/event/{event_type}")
async def trigger_event(event_type: str):
    market.inject_event(event_type)
    return {"status": "Event Injected", "event": event_type}

@router.websocket("/ws/market")
async def market_stream(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # 1. Step simulation
            market_state = market.step()
            
            # 2. Run PyTorch inference
            ml_analysis = ai_engine.evaluate_market(market_state["ml_features"])
            
            payload = {
                "market": market_state,
                "ai": ml_analysis
            }
            
            await websocket.send_json(payload)
            await asyncio.sleep(0.12) # 120ms tick rate
    except Exception as e:
        print(f"[WS] Client Disconnected: {e}")
