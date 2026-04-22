const User = require('../models/User');
const Task = require('../models/Task');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');

/**
 * @desc    Get all users (admin only)
 * @route   GET /api/v1/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).skip(skip).limit(parseInt(limit)).sort('-createdAt');

    return paginatedResponse(
      res,
      users,
      { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) },
      'Users fetched'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user role (admin only)
 * @route   PATCH /api/v1/admin/users/:id/role
 * @access  Private/Admin
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return errorResponse(res, 'Invalid role. Must be "user" or "admin"', 400);
    }

    // Prevent admin from removing their own admin role
    if (req.params.id === req.user._id.toString() && role !== 'admin') {
      return errorResponse(res, 'Cannot change your own admin role', 400);
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return errorResponse(res, 'User not found', 404);

    return successResponse(res, { user }, 'User role updated');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle user active status (admin only)
 * @route   PATCH /api/v1/admin/users/:id/status
 * @access  Private/Admin
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);

    if (req.params.id === req.user._id.toString()) {
      return errorResponse(res, 'Cannot deactivate your own account', 400);
    }

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    return successResponse(res, { user }, `User ${user.isActive ? 'activated' : 'deactivated'}`);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard stats (admin only)
 * @route   GET /api/v1/admin/stats
 * @access  Private/Admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus, recentUsers] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.find().sort('-createdAt').limit(5).select('name email role createdAt'),
    ]);

    return successResponse(
      res,
      { totalUsers, totalTasks, tasksByStatus, recentUsers },
      'Dashboard stats fetched'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, updateUserRole, toggleUserStatus, getDashboardStats };
