export async function uploadAudio(buffer, fileName) {
  const token = process.env.YEMOT_TOKEN;
  if (!token) throw new Error("YEMOT_TOKEN is missing");
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new Error("Audio buffer is empty");

  const form = new FormData();
  form.append("token", token);
  form.append("path", `ivr2:/AI/${fileName}`);
  form.append("convertAudio", "1");
  form.append("file", new Blob([buffer], { type: "audio/wav" }), fileName);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  let response;
  try {
    response = await fetch("https://www.call2all.co.il/ym/api/UploadFile", {
      method: "POST", body: form, signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }
  if (!response.ok) throw new Error(`Yemot upload failed with HTTP ${response.status}`);
  const result = await response.json();
  if (result.responseStatus !== "OK") throw new Error(result.message || "Yemot rejected audio upload");
  return `/AI/${fileName.replace(/\.wav$/i, "")}`;
}