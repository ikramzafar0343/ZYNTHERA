const userService = require('../services/userService');
const moodService = require('../services/moodService');
const analysisService = require('../services/analysisService');
const crisisService = require('../services/crisisService');
const sendResponse = require('../utils/response');
const User = require('../models/User');
const Mood = require('../models/Mood');
const EmotionAnalysis = require('../models/EmotionAnalysis');
const path = require('path');
const mongoose = require('mongoose');

// @desc    Get dashboard analytics
// @route   GET /api/v1/admin/analytics
// @access  Private/Admin
exports.getAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalMoods = await Mood.countDocuments();
    const totalAnalyses = await EmotionAnalysis.countDocuments();
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newUsers = await User.countDocuments({ 
      createdAt: { $gte: thirtyDaysAgo } 
    });

    const avgMood = await Mood.aggregate([
      { $group: { _id: null, avg: { $avg: '$score' } } }
    ]);

    return sendResponse(res, 200, true, 'Analytics fetched successfully', {
      totalUsers,
      totalMoods,
      totalAnalyses,
      newUsers,
      avgMoodScore: avgMood[0]?.avg || 0,
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Get all users
// @route   GET /api/v1/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, sort, role, status } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;

    const result = await userService.getAllUsers(filter, { page, limit, sort });

    return sendResponse(res, 200, true, 'Users fetched successfully', result.users, {
      total: result.total,
      page: result.page,
      pages: result.pages,
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Update user status/role
// @route   PUT /api/v1/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res, next) => {
  try {
    const userToUpdate = await User.findById(req.params.id);
    if (!userToUpdate) {
      return sendResponse(res, 404, false, 'User not found');
    }

    // Prevent modifying SUPER_ADMIN
    if (userToUpdate.role === 'SUPER_ADMIN') {
      return sendResponse(res, 403, false, 'Action not permitted on Super Admin');
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    return sendResponse(res, 200, true, 'User updated successfully', user);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

const resourceService = require('../services/resourceService');

const serializeResource = (resource) => {
  if (!resource) return resource;
  const obj = typeof resource.toObject === 'function' ? resource.toObject() : resource;
  return {
    ...obj,
    thumbnail: obj.thumbnail || obj.image || '',
    description: obj.description || obj.content || '',
  };
};

// @desc    Delete user
// @route   DELETE /api/v1/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const userToDelete = await User.findById(req.params.id);
    if (!userToDelete) {
      return sendResponse(res, 404, false, 'User not found');
    }

    // Prevent deleting SUPER_ADMIN
    if (userToDelete.role === 'SUPER_ADMIN') {
      return sendResponse(res, 403, false, 'Super Admin cannot be deleted');
    }

    await User.findByIdAndDelete(req.params.id);
    return sendResponse(res, 200, true, 'User deleted successfully');
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Get all resources for moderation
// @route   GET /api/v1/admin/resources
// @access  Private/Admin
exports.getAllResources = async (req, res, next) => {
  try {
    const { page, limit, sort, category, type, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (type) filter.type = type;
    if (search) {
      const q = String(search).trim();
      if (q) {
        const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ title: regex }, { content: regex }, { author: regex }, { url: regex }];
      }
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

// @desc    Create/Update resource
// @route   POST /api/v1/admin/resources
// @access  Private/Admin
exports.upsertResource = async (req, res, next) => {
  try {
    const { id, ...resourceData } = req.body;

    if (id && !mongoose.isValidObjectId(id)) {
      return sendResponse(res, 400, false, 'Invalid resource id');
    }

    const title = String(resourceData.title || '').trim();
    const category = String(resourceData.category || '').trim();
    const type = String(resourceData.type || '').trim();
    const duration = String(resourceData.duration || '').trim();
    const status = String(resourceData.status || 'Draft').trim();
    const url = resourceData.url ? String(resourceData.url).trim() : '';
    const content = resourceData.content ? String(resourceData.content) : '';
    const image = resourceData.image ? String(resourceData.image).trim() : '';

    if (!title || !category || !type || !duration) {
      return sendResponse(res, 400, false, 'Missing required fields: title, category, type, duration');
    }
    if (!['Draft', 'Published', 'Review'].includes(status)) {
      return sendResponse(res, 400, false, 'Invalid status');
    }
    if (req.file?.path) {
      const filename = path.basename(req.file.path);
      resourceData.image = `/uploads/${filename}`;
    }
    let resource;

    resourceData.title = title;
    resourceData.category = category;
    resourceData.type = type;
    resourceData.duration = duration;
    resourceData.status = status;
    resourceData.url = url;
    resourceData.content = content;

    if (!id) {
      const hasImage = Boolean(resourceData.image) || Boolean(image);
      if (!hasImage) {
        return sendResponse(res, 400, false, 'Image is required for new resources');
      }
      if (!resourceData.image && image) resourceData.image = image;
    }

    if (id) {
      resource = await resourceService.updateResource(id, resourceData);
    } else {
      resource = await resourceService.createResource(resourceData);
    }
    return sendResponse(res, 200, true, 'Resource saved successfully', serializeResource(resource));
    return sendResponse(res, 200, true, 'Resource saved successfully', serializeResource(resource));
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Delete resource
// @route   DELETE /api/v1/admin/resources/:id
// @access  Private/Admin
exports.deleteResource = async (req, res, next) => {
  try {
    await resourceService.deleteResource(req.params.id);
    return sendResponse(res, 200, true, 'Resource deleted successfully');
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
