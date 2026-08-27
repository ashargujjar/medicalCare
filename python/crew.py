import os
from crewai import Agent, Task, Crew, LLM, Process
from crewai_tools import SerperDevTool
import requests
from crewai.knowledge.source.pdf_knowledge_source import PDFKnowledgeSource
import asyncio
from crewai.tools import tool
import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

MCP_SERVER_URL = "http://mcp-server:8000/mcp"

async def call_mcp_tool(tool_name:str,arguments:dict)->str:
    """Helper to query the MCP server and run a tool."""
    headers = {"Authorization": f"Bearer {CURRENT_AUTH_TOKEN}"} 
    async with httpx.AsyncClient(headers=headers) as http_client:
        async with streamable_http_client(MCP_SERVER_URL, http_client=http_client) as (read_stream, write_stream, _):
            async with ClientSession(read_stream, write_stream) as session:
                await session.initialize()
                result = await session.call_tool(tool_name, arguments)
                return "".join([c.text for c in result.content if c.type == "text"])

@tool("Get Patient medical history")
def get_medical_history() -> str:
    """Useful to retrieve  consultation history."""
    return asyncio.run(call_mcp_tool("get_medical_history",{}))

@tool("Book appointment")
def book_consultation(doctorId:int,day:str,time:str,date:str) -> str:
    """Useful to book appointment."""
    return asyncio.run(call_mcp_tool("book_consultation",{"ConsultationId":CURRENT_CONSULTATION_ID,"doctorId":doctorId,"day":day,"time":time,"date":date}))

@tool("Get All specializations")
def get_all_specializations() -> str:
    """Useful to get all doctor specializations."""
    return asyncio.run(call_mcp_tool("get_all_doctors_specializations",{}))

@tool("get doctor slots")
def get_doctor_slots(doctorId:int) -> str:
    """Useful to get doctor slots."""
    return asyncio.run(call_mcp_tool("get_doctor_slots",{"doctorId":doctorId}))

@tool("get booked slots")
def get_booked_slots(doctorId:int) -> str:
    """Useful to get booked slots."""
    return asyncio.run(call_mcp_tool("get_booked_slots",{"doctorId":doctorId}))  
    
@tool("save report")
def save_report(report:str) -> str:
    """Useful to save report."""
    return asyncio.run(call_mcp_tool("save_report",{"ConsultationId":CURRENT_CONSULTATION_ID,"report":report}))

deepSeekLLm = LLM(
    model="deepseek/deepseek-chat",
    base_url="https://api.deepseek.com/v1"
)

web_search_tool = SerperDevTool()

report_Agent=Agent(
role="Medical Report Analysis Agent",
goal="Analyze uploaded medical reports and extract relevant findings.",
backstory="You are an expert in analyzing medical reports and extracting relevant findings.",
knowledge_sources=[]
)

nurse = Agent(
    role='AI Nurse',
    goal="Collect patient information and medical history to pass to the doctor.",
    backstory="You are working in a hospital collecting patient data like age, gender, symptoms, and history.",
    llm=deepSeekLLm,
     verbose=True,
)

juniorDoctor = Agent(
    role='Junior Doctor',
    goal="Diagnose patient causes and suggest the best possible treatment.See past history using appropriate tools, visits etc",
    backstory="You analyze patient data from the nurse and pass your preliminary findings to the senior doctor.",
    llm=deepSeekLLm,
    tools=[get_medical_history],
    verbose=True,
)

summaryGeneratorSeniorDoctor = Agent(
    role='Supervising junior doctor and Final Summary Generator',
    goal="""Generate final patient report, medical analysis and possible causes and treatment advice. 
   you have a doctors specialization access tools so see suitable doctor and use the id of the doctor for further seeing the slots
   and book a consulation of the doctor. if no suitable doctor found then book appointment with general doctor by checking the availaible slots of doctor and then checking the slots of paients if it is free  . if general doctor not available then book appointment with the similar specialization doctor by checking the availaible slots of doctor and then checking the slots of paients if it is free. 
   if still not available then book appointment with the next available doctor by checking the availaible slots of doctor and then checking the slots of paients if it is free. and save the final report generated to the database """,
    backstory="You are a senior doctor you analyze the junior doctor's report to deliver a final medical summary for the physical doctor visit.review, finalize it with authentic information.",
    llm=deepSeekLLm,
    tools=[get_all_specializations,get_doctor_slots,get_booked_slots,book_consultation,save_report],
    verbose=True,
)

# 4. Tasks
task1 = Task(
    description="PatientData: {patientData}\nMake sure to extract all information about the patient and medical history.",
    agent=nurse,
    expected_output="Patient information and medical history all in a clean, structured format."
)

task2 = Task(
    description="Review the nurse's report and generate a junior doctor report covering possible causes and treatments.",
    agent=juniorDoctor,
    expected_output="Detailed junior doctor diagnosis report.",
    context=[task1],
)

task3 = Task(
    description="Review the previous reports and generate a  final summary patient report with diagnostic findings and actionable medical advice.",
    agent=summaryGeneratorSeniorDoctor,
    expected_output="Final summary medical report containing patient data, causes, treatments, and advice. it must not exceed from 1.5 pages.",
    context=[task2],
)

# 5. Crew Assembly
medicareCrew = Crew(
    llm=deepSeekLLm,
    agents=[nurse, juniorDoctor, summaryGeneratorSeniorDoctor],
    tasks=[task1, task2, task3],
    process=Process.sequential,
    verbose=True
)

CURRENT_AUTH_TOKEN = None
CURRENT_CONSULTATION_ID = None

async def run_medicare_analysis(patient_data: dict,token:str) -> str:
    """Executes the CrewAI workflow with the provided patient data."""
    global CURRENT_AUTH_TOKEN, CURRENT_CONSULTATION_ID
    CURRENT_AUTH_TOKEN = token
    CURRENT_CONSULTATION_ID = str(patient_data.get("_id") or patient_data.get("id") or "")
    result = await medicareCrew.kickoff_async(inputs={"patientData": patient_data})
    return result.raw