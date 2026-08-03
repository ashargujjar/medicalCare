import os

from crewai import Agent, Task, Crew, LLM, Process
from crewai_tools import SerperDevTool

from donload import (
    download_all_reports,
    create_pdf_knowledge,
    create_report_agent
)


# =========================================================
# CONFIG
# =========================================================

# os.environ["OPENAI_API_KEY"] = "REDACTED_OPENAI_KEY"

deepSeekLLM = LLM(
    model="deepseek/deepseek-chat",
    base_url="https://api.deepseek.com/v1",
    api_key=os.environ.get("DEEPSEEK_API_KEY")
)

web_search_tool = SerperDevTool()


# =========================================================
# AGENTS
# =========================================================

nurse = Agent(
    role="AI Nurse",

    goal=(
        "Collect patient information and medical history "
        "and organize it for the medical team."
    ),

    backstory=(
        "You work in a hospital collecting patient information "
        "such as age, gender, symptoms, allergies and medical history."
    ),

    llm=deepSeekLLM,

    verbose=True
)


juniorDoctor = Agent(
    role="Junior Doctor Assistant",

    goal=(
        "Review patient information and available medical "
        "report findings and prepare a preliminary clinical assessment."
    ),

    backstory=(
        "You analyze information collected by the nurse and "
        "medical report findings and prepare a preliminary "
        "assessment for senior review."
    ),

    llm=deepSeekLLM,

    verbose=True
)


summaryGeneratorSeniorDoctor = Agent(
    role="Senior Doctor Assistant and Final Summary Generator",

    goal=(
        "Generate a final patient case summary using "
        "patient information and available medical report findings."
    ),

    backstory=(
        "You review the work of other agents and generate "
        "a structured summary for review by a physical doctor."
    ),

    llm=deepSeekLLM,

    tools=[web_search_tool],

    verbose=True
)


# =========================================================
# MAIN FUNCTION
# =========================================================

def run_medicare_analysis(patient_data: dict) -> str:

    # Fresh lists for every request
    agents = []
    tasks = []

    # Uploaded reports
    uploaded_reports = patient_data.get(
        "uploadedReports",
        []
    )

    report_task = None
    downloaded_reports = []

    try:

        # =================================================
        # TASK 1 — AI NURSE
        # =================================================

        task1 = Task(

            description="""

            PatientData:

            {patientData}

            Extract and organize:

            - Patient information
            - Age
            - Gender
            - Symptoms
            - Allergies
            - Medical history
            - Current medications
            - Other relevant information

            Do not invent information.

            Only use information provided
            in the patient data.

            """,

            agent=nurse,

            expected_output="""

            Clean structured patient information
            and medical history.

            """
        )

        agents.append(nurse)
        tasks.append(task1)


        # =================================================
        # MEDICAL REPORTS
        # =================================================

        if uploaded_reports:

            print(
                f"Found {len(uploaded_reports)} reports"
            )

            # ---------------------------------------------
            # Download reports from Cloudinary
            # ---------------------------------------------

            downloaded_reports = download_all_reports(
                uploaded_reports
            )


            # ---------------------------------------------
            # Create CrewAI PDF Knowledge
            # ---------------------------------------------

            pdf_knowledge = create_pdf_knowledge(
                downloaded_reports
            )


            # ---------------------------------------------
            # Create Report Analysis Agent
            # ---------------------------------------------

            report_agent = create_report_agent(
                pdf_knowledge
            )


            # ---------------------------------------------
            # Report Analysis Task
            # ---------------------------------------------

            report_task = Task(

                description="""

                Analyze all uploaded medical reports.

                Retrieve relevant information from
                the uploaded medical reports.

                Extract:

                - Report name/type
                - Important findings
                - Relevant measurements
                - Important observations
                - Findings relevant to the patient's symptoms

                Do not invent information.

                Only use information available
                in the uploaded reports.

                """,

                agent=report_agent,

                expected_output="""

                A structured medical report analysis containing:

                - Report name/type
                - Important findings
                - Relevant observations
                - Relevant measurements
                - Concise report summary

                """
            )

            agents.append(report_agent)
            tasks.append(report_task)


        # =================================================
        # TASK 2 — JUNIOR DOCTOR
        # =================================================

        # Junior Doctor receives:
        # 1. Nurse result
        # 2. Report Agent result (if reports exist)

        junior_context = [
            task1
        ]

        if report_task:

            junior_context.append(
                report_task
            )


        task2 = Task(

            description="""

            Review the patient's information collected
            by the nurse.

            If medical report analysis is available,
            review those findings as well.

            Prepare a preliminary clinical assessment.

            Clearly distinguish between:

            - Patient-reported information
            - Medical report findings
            - Preliminary observations

            Do not invent information.

            Do not claim a confirmed diagnosis.

            """,

            agent=juniorDoctor,

            expected_output="""

            Structured preliminary clinical assessment.

            The assessment should clearly distinguish:

            - Patient information
            - Medical report findings
            - Preliminary observations

            """,

            context=junior_context
        )

        agents.append(juniorDoctor)
        tasks.append(task2)


        # =================================================
        # TASK 3 — SENIOR DOCTOR
        # =================================================

        # Senior Doctor receives everything
        final_context = [
            task1
        ]

        if report_task:

            final_context.append(
                report_task
            )

        final_context.append(
            task2
        )


        task3 = Task(

            description="""

            Generate the final patient case report.

            Combine:

            1. Patient information
            2. Medical report findings, when available
            3. Preliminary clinical assessment

            Create a concise report suitable for
            review by a physical doctor.

            Do not invent information.

            Do not claim a confirmed diagnosis.

            Clearly distinguish between:

            - Patient-reported information
            - Report findings
            - Preliminary observations

            Keep the final report within approximately
            1.5 pages.

            """,

            agent=summaryGeneratorSeniorDoctor,

            expected_output="""

            Final structured patient case report containing:

            - Patient information
            - Symptoms and medical history
            - Medical report findings, if available
            - Preliminary clinical assessment
            - Relevant observations
            - Recommendations for physical doctor review

            """,

            context=final_context
        )

        agents.append(
            summaryGeneratorSeniorDoctor
        )

        tasks.append(
            task3
        )


        # =================================================
        # CREATE CREW
        # =================================================

        medicareCrew = Crew(

            agents=agents,

            tasks=tasks,

            process=Process.sequential,

            verbose=True
        )


        # =================================================
        # RUN CREW
        # =================================================

        result = medicareCrew.kickoff(

            inputs={
                "patientData": patient_data
            }
        )


        print("FINAL RESULT:")
        print(result.raw)

        return result.raw


    except Exception as e:

        print(
            f"Error during Medicare analysis: {e}"
        )

        raise


    finally:

        # =================================================
        # DELETE TEMPORARY PDF FILES
        # =================================================

        for report in downloaded_reports:

            path = os.path.join(
                "knowledge",
                report["path"]
            )

            if os.path.exists(path):

                os.remove(path)

                print(
                    f"Deleted temporary file: {path}"
                )