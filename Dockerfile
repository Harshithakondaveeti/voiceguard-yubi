FROM node:20.18.3-alpine AS frontend-build
WORKDIR /frontend
COPY src/frontend/package.json ./
RUN npm install
COPY src/frontend/ ./
RUN npm run build

FROM python:3.11.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY src/ ./src/
COPY --from=frontend-build /frontend/dist ./frontend_dist
COPY tests/ ./tests/
ENV VOICEGUARD_DB=/data/voiceguard.db
RUN mkdir -p /data
EXPOSE 8000
CMD ["uvicorn", "src.backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
