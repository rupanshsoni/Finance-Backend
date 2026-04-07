const usersService = require('./users.service');
const { sendSuccess } = require('../../utils/response');

const list = (req, res, next) => {
  try {
    const users = usersService.listUsers();
    return sendSuccess(res, 200, 'Users retrieved', users);
  } catch (err) {
    next(err);
  }
};

const getById = (req, res, next) => {
  try {
    const user = usersService.getUserById(req.params.id);
    return sendSuccess(res, 200, 'User retrieved', user);
  } catch (err) {
    next(err);
  }
};

const updateRole = (req, res, next) => {
  try {
    const user = usersService.updateRole(req.params.id, req.body.role, req.user.id);
    return sendSuccess(res, 200, 'User role updated', user);
  } catch (err) {
    next(err);
  }
};

const updateStatus = (req, res, next) => {
  try {
    const user = usersService.updateStatus(req.params.id, req.body.status, req.user.id);
    return sendSuccess(res, 200, 'User status updated', user);
  } catch (err) {
    next(err);
  }
};

const deleteUser = (req, res, next) => {
  try {
    const result = usersService.deleteUser(req.params.id, req.user.id);
    return sendSuccess(res, 200, result.message, null);
  } catch (err) {
    next(err);
  }
};

module.exports = { list, getById, updateRole, updateStatus, deleteUser };
