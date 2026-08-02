import os
from crewai import Agent, Task, Crew, LLM, Process
from crewai_tools import SerperDevTool

os.environ["OPENAI_API_KEY"] = "NA"

deepSeekLLm = LLM(
    model="deepseek/deepseek-chat",
    base_url="https://api.deepseek.com/v1"
)

web_search_tool = SerperDevTool()

nurse = Agent(
    role='AI Nurse',
    goal="Collect patient information and medical history to pass to the doctor.",
    backstory="You are working in a hospital collecting patient data like age, gender, symptoms, and history.",
    llm=deepSeekLLm,
    tools=[],
    verbose=True,
)

juniorDoctor = Agent(
    role='Junior Doctor',
    goal="Diagnose patient causes and suggest the best possible treatment.",
    backstory="You analyze patient data from the nurse and pass your preliminary findings to the senior doctor.",
    llm=deepSeekLLm,
    tools=[web_search_tool],
    verbose=True,
)

summaryGeneratorSeniorDoctor = Agent(
    role='Summary Generator Senior Doctor',
    goal="Generate final patient report, medical analysis, possible causes, and treatment advice.",
    backstory="You analyze the junior doctor's report to deliver a final medical summary for the patient.",
    llm=deepSeekLLm,
    tools=[web_search_tool],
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
    output_file='junior_doctor_report.txt'
)

task3 = Task(
    description="Review the previous reports and generate a comprehensive final patient report with diagnostic findings and actionable medical advice.",
    agent=summaryGeneratorSeniorDoctor,
    expected_output="Final comprehensive medical report containing patient data, causes, treatments, and advice.",
    context=[task2],
    output_file='final_report.txt'
)

# 5. Crew Assembly
medicareCrew = Crew(
    llm=deepSeekLLm,
    agents=[nurse, juniorDoctor, summaryGeneratorSeniorDoctor],
    tasks=[task1, task2, task3],
    process=Process.sequential,
    verbose=True
)

def run_medicare_analysis(patient_data: dict) -> str:
    """Executes the CrewAI workflow with the provided patient data."""
    result = medicareCrew.kickoff(inputs={"patientData": patient_data})
    return result.raw