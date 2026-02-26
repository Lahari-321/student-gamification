import { NextResponse } from "next/server";
import { uploadImage } from "@/actions/upload-image.action";

export async function POST(request: Request) {
  const formData = await request.formData();

  const result = await uploadImage(formData);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ url: result.url });
}

