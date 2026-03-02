from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Kalkulátor stavebných materiálov")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Hustota (t/m³) a cena (€/t) — slovenský trh 2025
MATERIALS = {
    "štrk":      {"density": 1.80, "price":  17.0, "label": "Štrk"},
    "drť":       {"density": 1.90, "price":  20.0, "label": "Drť"},
    "piesok":    {"density": 1.60, "price":  12.0, "label": "Piesok"},
    "betón":     {"density": 2.40, "price": 140.0, "label": "Betón"},
    "asfalt":    {"density": 2.30, "price": 100.0, "label": "Asfalt"},
    "recyklát":  {"density": 1.70, "price":  10.0, "label": "Recyklát"},
}

CONSTRUCTION_TYPES = {
    "cesta":      "Cesta",
    "chodník":    "Chodník",
    "parkovisko": "Parkovisko",
}


class Layer(BaseModel):
    name: str
    thickness_cm: float
    material: str


class CalculationRequest(BaseModel):
    construction_type: str
    length_m: float
    width_m: float
    layers: List[Layer]


class LayerResult(BaseModel):
    name: str
    material_label: str
    thickness_cm: float
    volume_m3: float
    weight_t: float
    price_eur: float


class CalculationResponse(BaseModel):
    construction_type: str
    length_m: float
    width_m: float
    area_m2: float
    layers: List[LayerResult]
    total_volume_m3: float
    total_weight_t: float
    total_price_eur: float


@app.get("/materials")
def get_materials():
    return [
        {"key": k, "label": v["label"], "density": v["density"], "price": v["price"]}
        for k, v in MATERIALS.items()
    ]


@app.get("/construction-types")
def get_construction_types():
    return [{"key": k, "label": v} for k, v in CONSTRUCTION_TYPES.items()]


@app.post("/calculate", response_model=CalculationResponse)
def calculate(req: CalculationRequest):
    area = req.length_m * req.width_m
    layer_results: List[LayerResult] = []

    for layer in req.layers:
        mat = MATERIALS.get(layer.material)
        if not mat:
            continue
        thickness_m = layer.thickness_cm / 100
        volume = area * thickness_m
        weight = volume * mat["density"]
        price = weight * mat["price"]
        layer_results.append(LayerResult(
            name=layer.name,
            material_label=mat["label"],
            thickness_cm=layer.thickness_cm,
            volume_m3=round(volume, 3),
            weight_t=round(weight, 3),
            price_eur=round(price, 2),
        ))

    total_volume = round(sum(l.volume_m3 for l in layer_results), 3)
    total_weight = round(sum(l.weight_t for l in layer_results), 3)
    total_price = round(sum(l.price_eur for l in layer_results), 2)

    return CalculationResponse(
        construction_type=CONSTRUCTION_TYPES.get(req.construction_type, req.construction_type),
        length_m=req.length_m,
        width_m=req.width_m,
        area_m2=round(area, 2),
        layers=layer_results,
        total_volume_m3=total_volume,
        total_weight_t=total_weight,
        total_price_eur=total_price,
    )
