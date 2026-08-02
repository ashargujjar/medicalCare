from fastapi import FastAPI, Body

app = FastAPI()

@app.post("/analyze")
def analyze(data: dict = Body(...)):
     print(data)
     return data