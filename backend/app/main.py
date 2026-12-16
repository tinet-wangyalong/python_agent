from fastapi import FastAPI

app = FastAPI(
    title="AI Platform",
    description="AI 应用平台后端服务",
    version="0.1.0"
)


@app.get("/")
def root():
    return {
        "name": "AI Platform",
        "version": "0.1.0"
    }


@app.get("/health")
def health():
    return {
        "status": "ok"
    }