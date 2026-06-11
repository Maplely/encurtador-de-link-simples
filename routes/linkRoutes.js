const express = require("express");

const router = express.Router();

const linkController = 
require("../controllers/linkController");

router.post("/encurtar", linkController.criarLink);

router.get("/:codigo", linkController.redirecionar);

module.exports = router;