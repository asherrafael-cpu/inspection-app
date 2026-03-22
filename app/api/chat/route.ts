import { NextRequest } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { CHAT_SYSTEM_PROMPT } from "@/lib/prompts/chat";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const {
      message,
      conversationId,
      history = [],
    }: {
      message: string;
      conversationId?: string;
      history: Array<{ role: "user" | "assistant"; content: string }>;
    } = await req.json();

    const messages = [
      ...history,
      { role: "user" as const, content: message },
    ];

    const stream = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2000,
      system: CHAT_SYSTEM_PROMPT,
      messages,
      stream: true,
    });

    let fullResponse = "";
    let convId = conversationId;

    const readableStream = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            const text = chunk.delta.text;
            fullResponse += text;
            controller.enqueue(new TextEncoder().encode(text));
          }
        }

        // Save conversation to DB
        try {
          if (!convId) {
            const conv = await prisma.chatConversation.create({
              data: {
                title: message.slice(0, 50) + (message.length > 50 ? "..." : ""),
              },
            });
            convId = conv.id;
          }
          await prisma.chatMessage.createMany({
            data: [
              { conversationId: convId, role: "USER", content: message },
              {
                conversationId: convId,
                role: "ASSISTANT",
                content: fullResponse,
              },
            ],
          });
        } catch (e) {
          // Non-critical
        }

        // Send conversation ID as a special marker at the end
        controller.enqueue(
          new TextEncoder().encode(`\n__CONV_ID__${convId}__END__`)
        );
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
    console.error("Chat error:", error);
    return Response.json({ error: "שגיאה בעיבוד ההודעה" }, { status: 500 });
  }
}
