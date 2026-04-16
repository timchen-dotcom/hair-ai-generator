import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const image = formData.get("image") as File | null;
    const technique = formData.get("technique") as string;
    const gender = formData.get("gender") as string;
    const style = formData.get("style") as string;

    if (!technique || !gender || !style) {
      return NextResponse.json({ error: "缺少必要參數" }, { status: 400 });
    }

    const prompt = `你是一個頂級美髮設計師，請根據${image ? "這張照片的髮型細節，以及" : ""}使用者選擇的技術、性別、風格，寫出一篇吸引人的 IG 商業貼文，包含排版與3個最相關的Hashtag。

技術項目：${technique}
性別：${gender}
風格：${style}

請用繁體中文撰寫，貼文需要有吸引力、情感共鳴，並符合 IG 美髮貼文的風格。格式要有適當的換行與 emoji，讓貼文視覺上更美觀。`;

    const messages: Anthropic.MessageParam[] = [
      {
        role: "user",
        content: image
          ? [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: image.type as
                    | "image/jpeg"
                    | "image/png"
                    | "image/gif"
                    | "image/webp",
                  data: Buffer.from(await image.arrayBuffer()).toString(
                    "base64"
                  ),
                },
              },
              {
                type: "text",
                text: prompt,
              },
            ]
          : prompt,
      },
    ];

    const response = await client.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 1024,
      messages,
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ content: text });
  } catch (error) {
    console.error("API Error:", error);
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `API 錯誤: ${error.message}` },
        { status: error.status }
      );
    }
    return NextResponse.json({ error: "生成失敗，請稍後再試" }, { status: 500 });
  }
}
