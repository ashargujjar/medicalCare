from fastapi import FastAPI, Body
from crew import run_medicare_analysis
from fastapi import FastAPI, Body, Header
from rag import addReportToChroma
app = FastAPI()

@app.post("/analyze")
async def analyze(data: dict = Body(...),authorization:str = Header(default=None)):
    print(authorization)
    result=await run_medicare_analysis(data,token=authorization.split(" ")[1])
    print(result)
    return result

@app.post("/rag")
async def rag(data: dict = Body(...)):
    result=await addReportToChroma(data.get("reportText"),data.get("consultationId"))
    print(result)
    return result