from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Any, Dict, Optional
from omegaconf import OmegaConf, errors as omegaconf_errors
import uvicorn
import yaml

app = FastAPI(title="Interactive Config Resolver API")


class ResolveRequest(BaseModel):
    yaml: str
    use_kedro_loader: bool = False
    kedro_conf_path: Optional[str] = None


class ResolveResponse(BaseModel):
    resolved: Dict[str, Any]


@app.post("/api/resolve", response_model=ResolveResponse)
async def resolve_config(req: ResolveRequest):
    try:
        if req.use_kedro_loader and req.kedro_conf_path:
            # Use Kedro config loader
            try:
                from kedro.config import OmegaConfigLoader
            except ImportError:
                raise HTTPException(
                    status_code=500, detail="kedro package is not installed"
                )

            try:
                loader = OmegaConfigLoader(conf_source=req.kedro_conf_path)
                layered = loader.get("**/*.yml")
                layered_omega = OmegaConf.create(layered)
                resolved = OmegaConf.to_container(
                    OmegaConf.resolve(layered_omega), resolve=True
                )
            except Exception as e:
                raise HTTPException(
                    status_code=400,
                    detail=f"Kedro loader failed: {e} {req.use_kedro_loader} {req.kedro_conf_path}",
                )
        else:
            # Parse YAML string safely first
            try:
                yaml_dict = yaml.safe_load(req.yaml)
            except yaml.YAMLError as e:
                raise HTTPException(status_code=400, detail=f"Invalid YAML: {str(e)}")

            # Create OmegaConf object and resolve
            try:
                cfg = OmegaConf.create(yaml_dict)
                print(type(cfg), cfg)
                resolved = OmegaConf.to_container(cfg, resolve=True)
                print(type(resolved), resolved)
            except omegaconf_errors.OmegaConfBaseException as e:
                raise HTTPException(
                    status_code=400, detail=f"OmegaConf error: {str(e)}"
                )

        return {"resolved": resolved}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
