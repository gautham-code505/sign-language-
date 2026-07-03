from fastapi import APIRouter, File, Form, UploadFile, HTTPException
from typing import List
from backend.database import save_dataset, get_datasets, get_dataset, save_model, get_models, get_model
from backend.models import SaveDatasetRequest, DatasetResponse, DatasetDataResponse

router = APIRouter(tags=["studio"])

@router.post("/studio/datasets")
async def api_save_dataset(req: SaveDatasetRequest):
    await save_dataset(req.name, req.data)
    return {"message": "Dataset saved"}

@router.get("/studio/datasets", response_model=List[DatasetResponse])
async def api_get_datasets():
    return await get_datasets()

@router.get("/studio/datasets/{name}", response_model=DatasetDataResponse)
async def api_get_dataset(name: str):
    data = await get_dataset(name)
    if not data:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return DatasetDataResponse(data=data["data"])

@router.post("/studio/models")
async def api_save_model(
    name: str = Form(...),
    topology: str = Form(...),
    specs: str = Form(...),
    weights: UploadFile = File(...)
):
    weights_data = await weights.read()
    await save_model(name, topology, specs, weights_data)
    return {"message": "Model saved"}

@router.get("/studio/models")
async def api_get_models():
    return await get_models()

@router.get("/studio/models/{name}")
async def api_get_model(name: str):
    from fastapi.responses import JSONResponse, Response
    model = await get_model(name)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    return {
        "model_topology": model["model_topology"],
        "weight_specs": model["weight_specs"],
    }

@router.get("/studio/models/{name}/weights")
async def api_get_model_weights(name: str):
    from fastapi.responses import Response
    model = await get_model(name)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    return Response(content=model["weight_data"], media_type="application/octet-stream")
