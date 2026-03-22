import { NextRequest } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { REGULATIONS_SYSTEM_PROMPT } from "@/lib/prompts/regulations";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { question, history = [] } = await req.json();

    const messages = [
      ...history.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: question },
    ];

    const stream = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1500,
      system: REGULATIONS_SYSTEM_PROMPT,
      messages,
      stream: true,
    });

    // Collect for DB save
    let fullAnswer = "";

    const readableStream = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            const text = chunk.delta.text;
            fullAnswer += text;
            controller.enqueue(new TextEncoder().encode(text));
          }
        }

        // Save to DB
        try {
          await prisma.regulationQuery.create({
            data: { question, answer: fullAnswer },
          });
        } catch (e) {
          // Non-critical
        }

        controller.close();
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("Regulations error:", error);
    return Response.json(
      { error: "שגיאה בעיבוד השאלה" },
      { status: 500 }
    );
  }
}
