
const transactionService = require('../services/transactionService');
const validateTransaction = require('../validators/transactionValidator');

const {
    emitTransactionCreated,
    emitTransactionUpdated,
    emitTransactionDeleted,
    emitSystemNotification
} = require('../services/realtimeService');

function getTodayLocalDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function isValidDate(value) {
    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const parsed = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value;
}

function validateTransactionDate(value) {
    if (!isValidDate(value)) {
        return 'Укажите корректную дату операции.';
    }

    if (value > getTodayLocalDate()) {
        return 'Нельзя добавлять операции за будущие даты.';
    }

    return null;
}

const getAllTransactions = async (req, res, next) => {
    try {
        const transactions =
            await transactionService.getAllTransactions();

        return res.status(200).json(transactions);
    } catch (error) {
        next(error);
    }
};

const getTransactionById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Некорректный ID операции.'
            });
        }

        const transaction =
            await transactionService.getTransactionById(id);

        if (!transaction) {
            return res.status(404).json({
                error: 'Операция не найдена.'
            });
        }

        return res.status(200).json(transaction);
    } catch (error) {
        next(error);
    }
};

const createTransaction = async (req, res, next) => {
    try {
        const validation = validateTransaction(req.body);

        if (!validation.valid) {
            return res.status(400).json({
                error: validation.message
            });
        }

        const dateError = validateTransactionDate(req.body.date);

        if (dateError) {
            return res.status(400).json({
                error: dateError
            });
        }

        const transaction =
            await transactionService.createTransaction(req.body);

        const result = transaction.toJSON
            ? transaction.toJSON()
            : transaction;

        emitTransactionCreated(result);

        emitSystemNotification({
            type: 'success',
            message: 'В общем финансовом пространстве добавлена новая операция.',
            createdAt: new Date().toISOString()
        });

        return res.status(201).json(result);
    } catch (error) {
        next(error);
    }
};

const updateTransaction = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Некорректный ID операции.'
            });
        }

        const validation = validateTransaction(req.body);

        if (!validation.valid) {
            return res.status(400).json({
                error: validation.message
            });
        }

        const dateError = validateTransactionDate(req.body.date);

        if (dateError) {
            return res.status(400).json({
                error: dateError
            });
        }

        const transaction =
            await transactionService.updateTransaction(id, req.body);

        if (!transaction) {
            return res.status(404).json({
                error: 'Операция не найдена.'
            });
        }

        const result = transaction.toJSON
            ? transaction.toJSON()
            : transaction;

        emitTransactionUpdated(result);

        emitSystemNotification({
            type: 'success',
            message: 'Финансовая операция обновлена.',
            createdAt: new Date().toISOString()
        });

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const deleteTransaction = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Некорректный ID операции.'
            });
        }

        const transaction =
            await transactionService.deleteTransaction(id);

        if (!transaction) {
            return res.status(404).json({
                error: 'Операция не найдена.'
            });
        }

        const result = transaction.toJSON
            ? transaction.toJSON()
            : transaction;

        emitTransactionDeleted(result);

        emitSystemNotification({
            type: 'success',
            message: 'Финансовая операция удалена.',
            createdAt: new Date().toISOString()
        });

        return res.status(200).json({
            message: 'Операция успешно удалена.',
            transaction: result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllTransactions,
    getTransactionById,
    createTransaction,
    updateTransaction,
    deleteTransaction
};
