var express = require('express');
var router = express.Router();

let inventoryModel = require('../schemas/inventories')

function validateQuantity(product, quantity, res) {
    if (!product) {
        res.status(400).send({
            message: 'product is required'
        })
        return false;
    }

    if (typeof quantity !== 'number' || Number.isNaN(quantity) || quantity <= 0) {
        res.status(400).send({
            message: 'quantity must be a number greater than 0'
        })
        return false;
    }

    return true;
}

router.get('/', async function (req, res, next) {
    let inventories = await inventoryModel.find({}).populate({
        path: 'product'
    })
    res.send(inventories)
})

router.get('/:id', async function (req, res, next) {
    try {
        let inventory = await inventoryModel.findById(req.params.id).populate({
            path: 'product'
        })

        if (!inventory) {
            res.status(404).send({
                message: 'ID NOT FOUND'
            })
            return;
        }

        res.send(inventory)
    } catch (error) {
        res.status(404).send({
            message: 'ID NOT FOUND'
        })
    }
})

router.post('/add-stock', async function (req, res, next) {
    let { product, quantity } = req.body;
    if (!validateQuantity(product, quantity, res)) return;

    let updated = await inventoryModel.findOneAndUpdate(
        { product: product },
        { $inc: { stock: quantity } },
        { new: true }
    ).populate({ path: 'product' })

    if (!updated) {
        res.status(404).send({
            message: 'Inventory for product not found'
        })
        return;
    }

    res.send(updated)
})

router.post('/remove-stock', async function (req, res, next) {
    let { product, quantity } = req.body;
    if (!validateQuantity(product, quantity, res)) return;

    let updated = await inventoryModel.findOneAndUpdate(
        { product: product, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
    ).populate({ path: 'product' })

    if (!updated) {
        res.status(400).send({
            message: 'Inventory not found or stock is not enough'
        })
        return;
    }

    res.send(updated)
})

router.post('/reservation', async function (req, res, next) {
    let { product, quantity } = req.body;
    if (!validateQuantity(product, quantity, res)) return;

    let updated = await inventoryModel.findOneAndUpdate(
        { product: product, stock: { $gte: quantity } },
        { $inc: { stock: -quantity, reserved: quantity } },
        { new: true }
    ).populate({ path: 'product' })

    if (!updated) {
        res.status(400).send({
            message: 'Inventory not found or stock is not enough'
        })
        return;
    }

    res.send(updated)
})

router.post('/sold', async function (req, res, next) {
    let { product, quantity } = req.body;
    if (!validateQuantity(product, quantity, res)) return;

    let updated = await inventoryModel.findOneAndUpdate(
        { product: product, reserved: { $gte: quantity } },
        { $inc: { reserved: -quantity, soldCount: quantity } },
        { new: true }
    ).populate({ path: 'product' })

    if (!updated) {
        res.status(400).send({
            message: 'Inventory not found or reserved is not enough'
        })
        return;
    }

    res.send(updated)
})

module.exports = router;
