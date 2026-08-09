from mcp.server.fastmcp import FastMCP,Context
from verify import VerifyJwt
import requests
mcp = FastMCP(
    "Medicare mcp",
    host="0.0.0.0",
    port=8000
)



@mcp.tool()
async def get_all_doctors_specializations(ctx:Context):
    """
    Retrieve all doctor specializations.
    """
    auth_header = ctx.request_context.request.headers.get("Authorization")
    token =await VerifyJwt(auth_header)
    specializations_data=requests.get("http://backend:3000/doctor/specializations",headers={"Authorization":f"Bearer {token}"}).json()
    return specializations_data


@mcp.tool()
async def get_medical_history(ctx:Context):
    """
    Retrieve the patient's medical history.
    """
    auth_header = ctx.request_context.request.headers.get("Authorization")
    token = await VerifyJwt(auth_header)
    patient_data=requests.get("http://backend:3000/patient/consultations",headers={"Authorization":f"Bearer {token}"}).json()
    return patient_data
     

@mcp.tool()
async def book_consultation(ctx:Context,ConsultationId:str,doctorId:int,day:str,time:str,date:str):
    """
    Book a consultation.
    """
    auth_header = ctx.request_context.request.headers.get("Authorization")
    token = await VerifyJwt(auth_header)
    consultation_data=requests.post("http://backend:3000/consultation/book",headers={"Authorization":f"Bearer {token}"},json={
        "ConsultationId":ConsultationId,
        "doctorId":doctorId,
        "day":day,
        "time":time,
        "date":date
    }).json()   
    return consultation_data

@mcp.tool()
async def get_doctor_slots(ctx:Context,doctorId:int):
    """
    Retrieve the doctor's available slots.
    """
    auth_header = ctx.request_context.request.headers.get("Authorization")
    token = await VerifyJwt(auth_header)
    slots_data=requests.get(f"http://backend:3000/doctor/slots/{doctorId}",headers={"Authorization":f"Bearer {token}"}).json()   
    print(slots_data)   
    return slots_data    

@mcp.tool()
async def get_booked_slots(ctx:Context,doctorId:int):
    """
    Retrieve the doctor's booked slots.
    """
    auth_header = ctx.request_context.request.headers.get("Authorization")
    token = await VerifyJwt(auth_header)
    booked_slots_data=requests.get(f"http://backend:3000/consultation/bookedSlots/{doctorId}",headers={"Authorization":f"Bearer {token}"}).json()   
    print(booked_slots_data)   
    return booked_slots_data    

@mcp.tool()
async def save_report(ctx:Context,ConsultationId:str,report:str):
    """
    Save the report.
    """
    auth_header = ctx.request_context.request.headers.get("Authorization")
    token = await VerifyJwt(auth_header)
    report_data=requests.post("http://backend:3000/consultation/saveReport",headers={"Authorization":f"Bearer {token}"},json={
        "ConsultationId":ConsultationId,
        "report":report
    }).json()   
    print(report_data)   
    return report_data    
        
if __name__ == "__main__":
    mcp.run(
        transport="streamable-http"
    )