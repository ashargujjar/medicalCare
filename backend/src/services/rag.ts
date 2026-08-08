import { OpenAIEmbeddings, ChatOpenAI } from "@langchain/openai"
import {
    PromptTemplate,
} from "@langchain/core/prompts"
import {
    StringOutputParser,
} from "@langchain/core/output_parsers"
import { Chroma } from "@langchain/community/vectorstores/chroma"
const CHROMA_URI = process.env.CHROMA_URI
export const queryReportRAG = async (reportId: string, question: string) => {
    const vectorStore = await Chroma.fromExistingCollection(
        new OpenAIEmbeddings(
            { apiKey: process.env.OPENAI_API_KEY }
        ),
        {
            collectionName: "ai-clinic",
            url: CHROMA_URI,

        }
    )
    const retriever = vectorStore.asRetriever({
        k: 5,
        filter: {
            "report_id": reportId!
        }
    })
    const result = await retriever.invoke(question)
    console.log("retrieved documents are ", result)
    const contextText = result.map((doc) => doc.pageContent).join("\n\n");
    if (!contextText) {

        return "No relevant report data found for this consultation ID.";
    }
    const systemPrompt = `You are an AI doctor assistant. Use the following retrieved context to answer the patient's question:

{context}

Answer the following question:

{question}

If the answer is not in the context, say so.`;

    const prompt = PromptTemplate.fromTemplate(systemPrompt);
    const llm = new ChatOpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        model: "gpt-4o-mini",
        temperature: 0,
    });
    const outputParser = new StringOutputParser();

    const chain = prompt.pipe(llm).pipe(outputParser);

    return await chain.invoke({
        context: contextText,
        question,
    });
}

export const deleteReportRAG = async (consultationId: string, reportId?: string) => {
    try {
        const vectorStore = await Chroma.fromExistingCollection(
            new OpenAIEmbeddings(
                { apiKey: process.env.OPENAI_API_KEY }
            ),
            {
                collectionName: "ai-clinic",
                url: CHROMA_URI,
            }
        );

        const idsToDelete = Array.from(new Set([reportId, consultationId].filter(Boolean))) as string[];
        for (const id of idsToDelete) {
            try {
                await vectorStore.delete({
                    filter: { "report_id": id }
                });
                console.log(`[Chroma] Deleted report_id ${id} from vector store.`);
            } catch (err) {
                console.error(`[Chroma Delete Error for ${id}]:`, err);
            }
        }
    } catch (error) {
        console.error("Error connecting to Chroma vector store for deletion:", error);
    }
};