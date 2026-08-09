import requests
import os

from crewai import Agent
from crewai.knowledge.source.pdf_knowledge_source import PDFKnowledgeSource


KNOWLEDGE_DIR = "knowledge"

os.makedirs(KNOWLEDGE_DIR, exist_ok=True)


# =========================================================
# DOWNLOAD ONE PDF
# =========================================================




def download_pdf(url: str, file_name: str):

    file_path = os.path.join(
        KNOWLEDGE_DIR,
        file_name
    )

    response = requests.get(
        url,
        timeout=30
    )

    response.raise_for_status()

    with open(file_path, "wb") as file:
        file.write(response.content)

    return file_name


# =========================================================
# DOWNLOAD ALL REPORTS
# =========================================================

def download_all_reports(uploaded_reports):

    downloaded_reports = []

    for report in uploaded_reports:

        file_name = report["fileName"]

        saved_file = download_pdf(
            report["fileUrl"],
            file_name
        )

        downloaded_reports.append({
            "fileName": file_name,
            "path": saved_file
        })

    return downloaded_reports


# =========================================================
# CREATE CREWAI PDF KNOWLEDGE
# =========================================================

def create_pdf_knowledge(downloaded_reports):

    if not downloaded_reports:
        return None

    pdf_paths = []

    for report in downloaded_reports:

        pdf_paths.append(
            report["path"]
        )

    print("PDF paths:")
    print(pdf_paths)

    knowledge = PDFKnowledgeSource(
        file_paths=pdf_paths
    )

    return knowledge


# =========================================================
# CREATE REPORT ANALYSIS AGENT
# =========================================================

def create_report_agent(pdf_knowledge):

    if pdf_knowledge is None:
        return None

    report_agent = Agent(

        role="Medical Report Analysis Agent",

        goal=(
            "Analyze the patient's uploaded medical reports "
            "and extract relevant findings."
        ),

        backstory=(
            "You carefully analyze medical reports and extract "
            "relevant information from the provided documents. "
            "You must not invent findings that are not present "
            "in the reports."
        ),

        knowledge_sources=[
            pdf_knowledge
        ],

        verbose=True
    )

    return report_agent