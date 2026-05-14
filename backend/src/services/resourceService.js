const resourceRepository = require('../repositories/resourceRepository');
const vectorService = require('./vectorService');

class ResourceService {
  async getAllResources(filter, options) {
    return await resourceRepository.findAll(filter, options);
  }

  async getResourceById(id) {
    const resource = await resourceRepository.findById(id);
    if (!resource) {
      throw new Error('Resource not found');
    }
    return resource;
  }

  async createResource(resourceData) {
    const created = await resourceRepository.create(resourceData);
    vectorService.upsertResource(created).catch(() => {});
    return created;
  }

  async updateResource(id, updateData) {
    const resource = await resourceRepository.update(id, updateData);
    if (!resource) {
      throw new Error('Resource not found');
    }
    vectorService.upsertResource(resource).catch(() => {});
    return resource;
  }

  async deleteResource(id) {
    const resource = await resourceRepository.delete(id);
    if (!resource) {
      throw new Error('Resource not found');
    }
    return resource;
  }
}

module.exports = new ResourceService();
