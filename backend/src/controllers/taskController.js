const Task = require('../models/Task');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const logger = require('../utils/logger');

/**
 * @desc    Get all tasks (admin: all tasks, user: own tasks)
 * @route   GET /api/v1/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 10, sort = '-createdAt', search } = req.query;

    // Build query filter
    const filter = {};
    if (req.user.role !== 'admin') {
      filter.owner = req.user._id; // Users only see their own tasks
    }
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Task.countDocuments(filter);
    const tasks = await Task.find(filter)
      .populate('owner', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    return paginatedResponse(
      res,
      tasks,
      {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
      'Tasks fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single task
 * @route   GET /api/v1/tasks/:id
 * @access  Private
 */
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('owner', 'name email');

    if (!task) return errorResponse(res, 'Task not found', 404);

    // Only owner or admin can view
    if (task.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized to access this task', 403);
    }

    return successResponse(res, { task }, 'Task fetched');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create task
 * @route   POST /api/v1/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      tags,
      owner: req.user._id,
    });

    logger.info(`Task created: ${task._id} by user: ${req.user._id}`);

    return successResponse(res, { task }, 'Task created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/v1/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return errorResponse(res, 'Task not found', 404);

    // Only owner or admin can update
    if (task.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized to update this task', 403);
    }

    const { title, description, status, priority, dueDate, tags } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (tags !== undefined) updates.tags = tags;

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('owner', 'name email');

    logger.info(`Task updated: ${task._id} by user: ${req.user._id}`);

    return successResponse(res, { task: updatedTask }, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/v1/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return errorResponse(res, 'Task not found', 404);

    // Only owner or admin can delete
    if (task.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Not authorized to delete this task', 403);
    }

    await task.deleteOne();

    logger.info(`Task deleted: ${req.params.id} by user: ${req.user._id}`);

    return successResponse(res, null, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get task stats (admin only)
 * @route   GET /api/v1/tasks/stats
 * @access  Private/Admin
 */
const getTaskStats = async (req, res, next) => {
  try {
    const stats = await Task.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const priorityStats = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    const totalTasks = await Task.countDocuments();

    return successResponse(
      res,
      { totalTasks, byStatus: stats, byPriority: priorityStats },
      'Task stats fetched'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats };
