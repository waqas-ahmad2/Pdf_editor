// Loaded via <script> tag, create shortcut to access PDF.js exports.

// The workerSrc property shall be specified.
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";

let url = ""
let max_zoom = 5
let min_zoom = 0.25
let step_zoom = 0.25
let pdfDoc = null;
let pageNum = 1;
let scale = 1.0;
let canvas = document.getElementById("the-canvas");
let ctx = canvas.getContext("2d");
let pageRendering = false;
let pageNumPending = null;

/**
 * Get page info from document, resize canvas accordingly, and render page.
 * @param num Page number.
 */
function renderPage(num) {
pageRendering = true;
// Using promise to fetch the page
pdfDoc.getPage(num).then(function(page) {
    var viewport = page.getViewport({scale: scale});
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    // Render PDF page into canvas context
    var renderContext = {
    canvasContext: ctx,
    viewport: viewport
    };
    var renderTask = page.render(renderContext);

    // Wait for rendering to finish
    renderTask.promise.then(function() {
    pageRendering = false;
    if (pageNumPending !== null) {
        // New page rendering is pending
        renderPage(pageNumPending);
        pageNumPending = null;
    }
    });
});

// Update page counters
document.getElementById('page_num').textContent = num;
}

/**
 * If another page rendering in progress, waits until the rendering is
 * finised. Otherwise, executes rendering immediately.
 */
function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPage(num);
    }
}

/**
 * Displays previous page.
 */
function onPrevPage() {
if (pageNum <= 1) {
    return;
}
pageNum--;
queueRenderPage(pageNum);
}
document.getElementById('prev').addEventListener('click', onPrevPage);

/**
 * Displays next page.
 */
function onNextPage() {
if (pageNum >= pdfDoc.numPages) {
    return;
}
pageNum++;
queueRenderPage(pageNum);
}
document.getElementById('next').addEventListener('click', onNextPage);

/**
 * Asynchronously downloads PDF.
 */

document.getElementById("the-canvas").style.display = 'none';
// document.getElementById('page_num').innerHTML = "-"
// document.getElementById('page_count').innerHTML = "-"

let zoom_value = document.getElementById('zoom_value')
let zoom_out = document.getElementById('zoom_out')
let zoom_in = document.getElementById('zoom_in')
let zoom_reset = document.getElementById('zoom_reset')
zoom_value.value = scale.toFixed(2)

zoom_in.addEventListener("click",()=>{
    if(scale<max_zoom){
        scale+=step_zoom
        zoom_value.value = scale
        queueRenderPage(pageNum)
    }
    updatezoom()
})

zoom_out.addEventListener("click",()=>{
    if(scale>min_zoom){
        scale-=step_zoom
        zoom_value.value = scale.toFixed(2)
        queueRenderPage(pageNum)
    }
    updatezoom()
})


zoom_reset.addEventListener("click",()=>{
    scale=1.0
    zoom_value.value = scale.toFixed(2)
    queueRenderPage(pageNum)
    updatezoom()

})

function updatezoom(){
    zoom_in.disabled = scale>=max_zoom;
    zoom_out.disabled = scale<=min_zoom;
}



let choose_btn = document.getElementById("choose_btn")
choose_btn.addEventListener("change",(e)=>{
    let file = e.target.files[0]
    if(!file){
        alert("no file selected")
        return;
    }
    if(file.type!=='application/pdf' || !file.name.toLowerCase().endsWith(".pdf")){
        alert('invalid file format')
        return;
    }
    else{
        if(url){
            URL.revokeObjectURL(url)
        }
        url = URL.createObjectURL(file);
        document.getElementById("the-canvas").style.display = "block";

        pdfjsLib.getDocument(url).promise.then(function(pdfDoc_) {
        pdfDoc = pdfDoc_;
        document.getElementById('page_count').textContent = pdfDoc.numPages;
        pageNum = 1;
        
        // Initial/first page rendering
        renderPage(pageNum);  
        }).catch(err =>{
            alert("Error Loading Pdf" + err.message)
            document.getElementById("the-canvas").style.display = "none";
        })
    }
})