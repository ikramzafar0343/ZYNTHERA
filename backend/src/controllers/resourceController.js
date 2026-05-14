const resourceService = require('../services/resourceService');
const { semanticSearchResources } = require('../services/vectorService');
const Resource = require('../models/Resource');
const sendResponse = require('../utils/response');

const serializeResource = (resource) => {
  if (!resource) return resource;
  const obj = typeof resource.toObject === 'function' ? resource.toObject() : resource;
  return {
    ...obj,
    thumbnail: obj.thumbnail || obj.image || '',
    description: obj.description || obj.content || '',
  };
};

// @desc    Get all resources
// @route   GET /api/v1/resources
// @access  Public
exports.getResources = async (req, res, next) => {
  try {
    const { page, limit, sort, category, type, search } = req.query;
    const filter = { status: 'Published' };
    if (category) filter.category = category;
    if (type) filter.type = type;

    if (search) {
      const q = String(search);
      const hits = await semanticSearchResources({ query: q, n: Number(limit) || 12 });
      const ids = hits.map((h) => h.id).filter(Boolean);
      const resources = ids.length ? await Resource.find({ _id: { $in: ids }, status: 'Published' }) : [];
      const byId = new Map(resources.map((r) => [String(r._id), r]));
      const ordered = ids.map((id) => byId.get(String(id))).filter(Boolean).map(serializeResource);
      if (ordered.length) {
        return sendResponse(res, 200, true, 'Resources fetched successfully', ordered, {
          total: ordered.length,
          page: 1,
          pages: 1,
        });
      }
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const fallback = await Resource.find({
        status: 'Published',
        $or: [{ title: regex }, { content: regex }],
      })
        .sort('-views')
        .limit(Number(limit) || 12);
      const out = fallback.map(serializeResource);
      return sendResponse(res, 200, true, 'Resources fetched successfully', out, {
        total: out.length,
        page: 1,
        pages: 1,
      });
    }

    const result = await resourceService.getAllResources(filter, { page, limit, sort });

    return sendResponse(res, 200, true, 'Resources fetched successfully', result.resources.map(serializeResource), {
      total: result.total,
      page: result.page,
      pages: result.pages,
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Semantic search resources (ChromaDB)
// @route   GET /api/v1/resources/search?q=...
// @access  Public
exports.searchResources = async (req, res, next) => {
  try {
    const q = String(req.query?.q || '').trim();
    if (!q) return sendResponse(res, 400, false, 'Query param q is required');

    const hits = await semanticSearchResources({ query: q, n: Number(req.query?.limit) || 8 });
    const ids = hits.map((h) => h.id).filter(Boolean);
    if (!ids.length) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const fallback = await Resource.find({
        status: 'Published',
        $or: [{ title: regex }, { content: regex }],
      })
        .sort('-views')
        .limit(Number(req.query?.limit) || 8);
      return sendResponse(res, 200, true, 'Resources fetched successfully', fallback.map(serializeResource));
    }

    const resources = await Resource.find({ _id: { $in: ids }, status: 'Published' });
    const byId = new Map(resources.map((r) => [String(r._id), r]));
    const ordered = ids.map((id) => byId.get(String(id))).filter(Boolean).map(serializeResource);

    return sendResponse(res, 200, true, 'Resources fetched successfully', ordered);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Get single resource
// @route   GET /api/v1/resources/:id
// @access  Public
exports.getResource = async (req, res, next) => {
  try {
    const resource = await resourceService.getResourceById(req.params.id);
    return sendResponse(res, 200, true, 'Resource fetched successfully', serializeResource(resource));
  } catch (err) {
    return sendResponse(res, 404, false, err.message);
  }
};

// @desc    Create new resource
// @route   POST /api/v1/resources
// @access  Private/Admin
exports.createResource = async (req, res, next) => {
  try {
    const resource = await resourceService.createResource(req.body);
    return sendResponse(res, 201, true, 'Resource created successfully', resource);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Update resource
// @route   PUT /api/v1/resources/:id
// @access  Private/Admin
exports.updateResource = async (req, res, next) => {
  try {
    const resource = await resourceService.updateResource(req.params.id, req.body);
    return sendResponse(res, 200, true, 'Resource updated successfully', resource);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Delete resource
// @route   DELETE /api/v1/resources/:id
// @access  Private/Admin
exports.deleteResource = async (req, res, next) => {
  try {
    await resourceService.deleteResource(req.params.id);
    return sendResponse(res, 200, true, 'Resource deleted successfully');
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
