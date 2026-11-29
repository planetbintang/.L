import os
from openai import OpenAI


def main():
    token = os.environ.get("HF_TOKEN")
    if not token:
        raise RuntimeError(
            "HF_TOKEN belum tersedia. Tambahkan sebagai GitHub Actions Secret."
        )

    client = OpenAI(
        base_url="https://router.huggingface.co/v1",
        api_key=token,
    )
    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V3-0324",
        messages=[
            {
                "role": "user",
                "content": "Halo, perkenalkan dirimu.",
            }
        ],
    )
    answer = response.choices[0].message.content or "(Model tidak mengembalikan teks)"
    print(answer)
    with open("ai-runtime-output.txt", "w", encoding="utf-8") as output:
        output.write(answer + "\n")


if __name__ == "__main__":
    main()
