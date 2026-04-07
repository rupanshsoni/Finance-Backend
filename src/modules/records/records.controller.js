const recordsService = require('./records.service');
const { sendSuccess } = require('../../utils/response');

const create = (req, res, next) => {
  try {
    const record = recordsService.createRecord(req.body, req.user.id);
    return sendSuccess(res, 201, 'Record created successfully', record);
  } catch (err) {
    next(err);
  }
};

const list = (req, res, next) => {
  try {
    const { records, pagination } = recordsService.listRecords(req.query);
    return sendSuccess(res, 200, 'Records retrieved', records, { pagination });
  } catch (err) {
    next(err);
  }
};

const getById = (req, res, next) => {
  try {
    const record = recordsService.getRecordById(req.params.id);
    return sendSuccess(res, 200, 'Record retrieved', record);
  } catch (err) {
    next(err);
  }
};

const update = (req, res, next) => {
  try {
    const record = recordsService.updateRecord(req.params.id, req.body);
    return sendSuccess(res, 200, 'Record updated successfully', record);
  } catch (err) {
    next(err);
  }
};

const remove = (req, res, next) => {
  try {
    const result = recordsService.deleteRecord(req.params.id);
    return sendSuccess(res, 200, result.message, null);
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, getById, update, remove };
