let url = ""
let pdfDoc = null;
let scale = 1.0;
let fit_scale = 0

let display = document.querySelector('.display')
let current_page_num = document.getElementById('page_num')
let total_page_num = document.getElementById('page_count')
let choose_btn = document.getElementById("choose_btn")

/**
 * Get page info from document, resize canvas accordingly, and render page.
 * @param num Page number.
 */

function renderPage(num,canvas,viewport) {
    let ctx = canvas.getContext("2d");


    // Using promise to fetch the page and textcontent
    return pdfDoc.getPage(num).then(function(page) {

        let renderContext = {
        canvasContext: ctx,
        viewport: viewport
        };

        return page.render(renderContext).promise;
    });
}

function drawCanvas(num, canvas, textLayerDiv){
    const pixelRatio = window.devicePixelRatio || 1;
    pdfDoc.getPage(num).then(function(page) {

        let viewport = page.getViewport({scale: 1});
        let new_width = display.clientWidth / viewport.width
        let new_height = display.clientHeight / viewport.height
        fit_scale = Math.min(new_width,new_height)
        
       

        viewport = page.getViewport({scale:fit_scale})

        const displayWidth = viewport.width;
        const displayHeight = viewport.height;
        
        canvas.width = displayWidth * pixelRatio;
        canvas.height = displayHeight * pixelRatio;
        canvas.style.width = displayWidth + "px";
        canvas.style.height = displayHeight + "px";

        // Scale the context
        const ctx = canvas.getContext("2d");
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        
        // Correct text layer sizing with canvas to display text
        textLayerDiv.style.height = displayHeight + "px";
        textLayerDiv.style.width = displayWidth + "px";
        textLayerDiv.style.left = "0px";
        textLayerDiv.style.top = "0px";   
             

        renderPage(num,canvas,viewport).then(()=>{
            getText(num,textLayerDiv,viewport)  
        })
    })
}

function getText(num, textLayerDiv,viewport){
    pdfDoc.getPage(num).then(function(page){
        page.getTextContent().then((textContent) => {

            textLayerDiv.innerHTML = '';

            pdfjsLib.renderTextLayer({
                textContent: textContent,
                container: textLayerDiv,
                viewport: viewport,
                textDivs: [],
                enhanceTextSelection: true, // improves selection and alignment
            });
        });
    })
}


const observer = new IntersectionObserver(entries => {
    let mostVisible = null;

    entries.forEach(entry => {
        if (entry.isIntersecting) {
            if (!mostVisible || entry.intersectionRatio > mostVisible.intersectionRatio) {
                mostVisible = entry;
            }
        }
    });

    if (mostVisible) {
        current_page_num.value = mostVisible.target.dataset.page_id;
    }
}, {
    root: display,
    threshold: 0.5
});



function file_btn(e){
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
        display.innerHTML = ''
        

        if(url){
            URL.revokeObjectURL(url)
        }
        url = URL.createObjectURL(file);
        pdfjsLib.getDocument(url).promise.then(function(pdfDoc_) {
        pdfDoc = pdfDoc_;
        total_page_num.textContent = pdfDoc.numPages;
        current_page_num.disabled = false
        
        

        for (let num = 1; num < pdfDoc.numPages + 1; num++) {            
            // Initial/first page rendering
            
            let canvas = document.createElement("canvas");
            canvas.dataset.page_id = num
            canvas.dataset.is_rendered = false
            canvas.classList.add('canvas_style')
            
            let textLayerDiv = document.createElement("div");
            textLayerDiv.className = "text_layer"


            let page_wrapper = document.createElement("div")
            page_wrapper.className ="page_wrapper"

            display.appendChild(page_wrapper)            
            
            page_wrapper.appendChild(canvas)            
            page_wrapper.appendChild(textLayerDiv)
            
            drawCanvas(num, canvas,textLayerDiv)

            observer.observe(canvas)
        }

    }).catch(err =>{
            alert("Error Loading Pdf " + err.message)
        })
    }
}


function goto_page(e){
   let page = e.target.value
   if(e.key === 'Enter' && page){

//    scrollIntoView({behavior:"smooth",block:"start"})
        let move_to_page = document.querySelector(`[data-page_id="${page}"]`)
        move_to_page.scrollIntoView();
    }
}

current_page_num.addEventListener('keydown',goto_page)
choose_btn.addEventListener("change",file_btn)
    
