const { embedText } = require('./aiChatService');

const DEFAULT_COLLECTION = 'zynthera_resources';

const chromaFetch = async (path, init) => {
  const baseUrl = process.env.CHROMA_URL || 'http://localhost:8000';
  const url = `${baseUrl.replace(/\/$/, '')}${path.startsWith('/') ? '' : '/'}${path}`;
  const response = await fetch(url, init);
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const error = new Error(`Chroma request failed (${response.status})`);
    error.status = response.status;
    error.details = errText?.slice?.(0, 800) || '';
    throw error;
  }
  return response.json();
};

const getOrCreateCollection = async (name = DEFAULT_COLLECTION) => {
  try {
    const existing = await chromaFetch(`/api/v1/collections/${encodeURIComponent(name)}`, { method: 'GET' });
    return existing;
  } catch (err) {
    if (err.status !== 404) throw err;
  }

  return await chromaFetch('/api/v1/collections', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
};

const upsertResource = async (resource) => {
  try {
    if (!resource?._id) return;

    const embedModel = process.env.LLM_EMBED_MODEL || process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text';
    const text = [
      resource.title,
      resource.category,
      resource.type,
      resource.duration,
      resource.content,
      resource.url,
    ]
      .filter(Boolean)
      .join('\n');

    const embedding = await embedText({ model: embedModel, input: text });
    if (!embedding) return;

    const collection = await getOrCreateCollection();
    const collectionId = collection?.id || collection?.collection_id || collection?.uuid;
    if (!collectionId) return;

    const payload = {
      ids: [String(resource._id)],
      embeddings: [embedding],
      metadatas: [
        {
          resourceId: String(resource._id),
          title: resource.title,
          category: resource.category,
          type: resource.type,
        },
      ],
      documents: [text],
    };

    try {
      await chromaFetch(`/api/v1/collections/${encodeURIComponent(collectionId)}/upsert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      await chromaFetch(`/api/v1/collections/${encodeURIComponent(collectionId)}/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
  } catch {
    return;
  }
};

const semanticSearchResources = async ({ query, n = 5 }) => {
  try {
    const embedModel = process.env.LLM_EMBED_MODEL || process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text';
    const embedding = await embedText({ model: embedModel, input: query });
    if (!embedding) return [];

    const collection = await getOrCreateCollection();
    const collectionId = collection?.id || collection?.collection_id || collection?.uuid;
    if (!collectionId) return [];

    const result = await chromaFetch(`/api/v1/collections/${encodeURIComponent(collectionId)}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query_embeddings: [embedding],
        n_results: n,
        include: ['metadatas', 'documents', 'distances', 'ids'],
      }),
    });

    const ids = result?.ids?.[0] || [];
    const metadatas = result?.metadatas?.[0] || [];
    const documents = result?.documents?.[0] || [];
    const distances = result?.distances?.[0] || [];

    return ids.map((id, i) => ({
      id: String(id),
      metadata: metadatas[i] || null,
      document: documents[i] || null,
      distance: typeof distances[i] === 'number' ? distances[i] : null,
    }));
  } catch {
    return [];
  }
};

module.exports = {
  upsertResource,
  semanticSearchResources,
};
