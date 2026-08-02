from fastapi import FastAPI, Body
from crew import run_medicare_analysis
app = FastAPI()

@app.post("/analyze")
def analyze(data: dict = Body(...)):
     result=run_medicare_analysis(data)
     print(result)
     return result