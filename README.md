# Cipher

RAG over one PDF: Gemini embeddings and answers, FastAPI on Vercel.

## Deploy
1. Push these files to a GitHub repo and import it in Vercel.
2. Add GEMINI_API_KEY as an environment variable.
3. Deploy.
4. Add a Firewall rate limit rule for paths starting with /api/.

## Privacy
The PDF's text goes to Google for embedding and answering. Do not upload private documents.

## Live
Test it out yourself: https://cipheranypdf.vercel.app/
