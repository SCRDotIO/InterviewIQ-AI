const multer = require('multer')


 // temprari file store by multer
const upload = multer({
    storage : multer.memoryStorage(),
    limits : {
        // means 3 mb
       fieldSize : 3*1024*1024 ,
        fieldSize: 3 * 1024 * 1024
    }
})  



module.exports = upload;