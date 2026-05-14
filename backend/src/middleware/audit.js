const AuditLog = require('../models/AuditLog');

const auditLogger = (action, entity) => {
  return async (req, res, next) => {
    const originalJson = res.json;
    
    res.json = function (data) {
      res.json = originalJson;
      
      // Log only successful operations (or as needed)
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        AuditLog.create({
          user: req.user.id,
          action,
          entity,
          entityId: req.params.id || data.data?._id || null,
          oldData: req.method === 'PUT' ? req.body : null, // Simplification
          newData: data.data,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        }).catch(err => console.error('Audit log failed:', err));
      }
      
      return res.json(data);
    };
    
    next();
  };
};

module.exports = auditLogger;
