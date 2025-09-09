let array = [];
let currentAlgorithm = null;
let stopFlag = false;

let speed = document.getElementById('speed-slider').value;


// Track positions for resume
let bubble_i = 0, bubble_j = 0;
let selection_i = 0, selection_j = 0, selection_min = 0;
let insertion_i = 1, insertion_j = 0, insertion_key = null;

function generateArray() {
  stopFlag = true;
  array = [];
  bubble_i = bubble_j = 0;
  selection_i = selection_j = selection_min = 0;
  insertion_i = 1; insertion_j = 0; insertion_key = null;

  for (let i = 0; i < 5; i++) array.push(Math.floor(Math.random() * 90) + 10);
  showArray();
}

function showArray(highlight = [], swap = [], sorted = []) {
  const container = document.getElementById("array-container");
  container.innerHTML = "";
  array.forEach((num, idx) => {
    let div = document.createElement("div");
    div.classList.add("box");
    div.textContent = num;
    if (highlight.includes(idx)) div.classList.add("highlight");
    if (swap.includes(idx)) div.classList.add("swap");
    if (sorted.includes(idx)) div.classList.add("sorted");
    container.appendChild(div);
  });
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function setAlgorithm(algo) { currentAlgorithm = algo; }

function setAlgorithmTitle(name) {
  document.getElementById("algo-title").textContent = `Algorithm: ${name}`;
}


function startSorting() {
  stopFlag = false;
  if (!currentAlgorithm) { alert("Select algorithm first!"); return; }

  clearSteps();
  addStep(`Starting ${currentAlgorithm} sort...`);

  if (currentAlgorithm === "bubble") bubbleSort();
  else if (currentAlgorithm === "selection") selectionSort();
  else if (currentAlgorithm === "insertion") insertionSort();
  else if (currentAlgorithm === "merge") {
    // call async mergeSort and mark sorted only if not stopped
    (async () => {
        await mergeSort(0, array.length - 1);
        if (!stopFlag) {
            addStep("🎉 Array is sorted!");
            showArray([], [], array.map((_, i) => i));
        }
        })();
    }
  else if (currentAlgorithm === "quick") {
        (async () => {
        await quickSort(0, array.length - 1);
        if (!stopFlag) {
            addStep("🎉 Array is sorted!");
            showArray([], [], array.map((_, i) => i));
        }
        })();

    }
}


function stopSorting() { stopFlag = true; }

const stepsPanel = document.getElementById("steps-panel");

function addStep(text) {
  stepsPanel.innerHTML += text + "<br>";
  stepsPanel.scrollTop = stepsPanel.scrollHeight; // auto-scroll
}

function clearSteps() {
  stepsPanel.innerHTML = "<strong>Steps:</strong><br>";
}

function clearTrace() {
  document.getElementById("trace-panel").innerHTML = "";
}

function addTraceFrame(arr, i, j, label = "") {
  const panel = document.getElementById("trace-panel");

  // Frame wrapper
  const frame = document.createElement("div");
  frame.style.margin = "10px";
  frame.style.padding = "10px";
  frame.style.background = "#e8f1ff";
  frame.style.border = "1px solid #ccc";
  frame.style.borderRadius = "8px";

  // Step label
  const title = document.createElement("div");
  title.textContent = `i=${i}, j=${j} ${label}`;
  title.style.fontWeight = "bold";
  frame.appendChild(title);

  // Array row
  const row = document.createElement("div");
  row.style.display = "flex";
  row.style.gap = "8px";
  row.style.marginTop = "8px";

  arr.forEach((num, idx) => {
    const cell = document.createElement("div");
    cell.textContent = num;
    cell.style.width = "40px";
    cell.style.height = "40px";
    cell.style.display = "flex";
    cell.style.alignItems = "center";
    cell.style.justifyContent = "center";
    cell.style.border = "2px solid steelblue";
    cell.style.borderRadius = "6px";
    cell.style.background = "white";
    cell.style.fontWeight = "bold";

    // highlight compared cells
    if (idx === j || idx === j + 1) {
      cell.style.background = "orange";
      cell.style.color = "white";
    }

    row.appendChild(cell);
  });

  frame.appendChild(row);
  panel.appendChild(frame);
}



async function bubbleSort() {
  setAlgorithmTitle("Bubble Sort");  
  clearSteps();
  clearTrace();   // reset trace
  let n = array.length;

  for (let i = bubble_i; i < n - 1; i++) {
    for (let j = bubble_j; j < n - i - 1; j++) {
      if (stopFlag) { bubble_i = i; bubble_j = j; return; }

      addStep(`Comparing array[${j}] = ${array[j]} and array[${j+1}] = ${array[j+1]}`);
      showArray([j, j+1]);
      addTraceFrame(array, i, j, "Comparing");  // 👈 snapshot
      await sleep(speed);

      if (array[j] > array[j+1]) {
        addStep(`Swapping ${array[j]} and ${array[j+1]}`);
        [array[j], array[j+1]] = [array[j+1], array[j]];
        showArray([j, j+1]);
        addTraceFrame(array, i, j, "Swapped");  // 👈 snapshot
        await sleep(speed);
      }
    }
    bubble_j = 0;
  }
  addStep("Array is sorted!");
  showArray([], [], array.map((_, i) => i));
  bubble_i = bubble_j = 0;
  addTraceFrame(array, "-", "-", "✅ Sorted Array");  // final snapshot
}

async function selectionSort() {
  setAlgorithmTitle("Selection Sort");
  clearSteps();
  clearTrace();
  let n = array.length;

  for (let i = selection_i; i < n - 1; i++) {
    let minIdx = i;
    addStep(`Selecting position ${i}, initial minimum = ${array[minIdx]}`);
    addTraceFrame(array, i, minIdx, "New pass");

    for (let j = i + 1; j < n; j++) {
      if (stopFlag) { selection_i = i; return; }

      addStep(`Comparing array[${j}] = ${array[j]} with current min = ${array[minIdx]}`);
      showArray([i, j, minIdx]);
      addTraceFrame(array, i, j, "Comparing");
      await sleep(speed);

      if (array[j] < array[minIdx]) {
        minIdx = j;
        addStep(`Found new minimum = ${array[minIdx]} at index ${minIdx}`);
        addTraceFrame(array, i, minIdx, "New minimum");
      }
    }

    if (minIdx !== i) {
      addStep(`Swapping ${array[i]} and ${array[minIdx]}`);
      [array[i], array[minIdx]] = [array[minIdx], array[i]];
      showArray([i, minIdx]);
      addTraceFrame(array, i, minIdx, "Swapped");
      await sleep(speed);
    } else {
      addStep(`${array[i]} is already the smallest, placed correctly`);
      addTraceFrame(array, i, i, "Placed correctly");
    }
  }

  addStep("Array is sorted!");
  showArray([], [], array.map((_, i) => i));
  addTraceFrame(array, "-", "-", "✅ Sorted Array");
  selection_i = 0;
}

async function insertionSort() {
  setAlgorithmTitle("Insertion Sort");
  clearSteps();
  clearTrace();
  let n = array.length;

  for (let i = insertion_i; i < n; i++) {
    let key = array[i];
    let j = i - 1;
    addStep(`Inserting ${key} into sorted part`);
    addTraceFrame(array, i, j, "Picking key");

    while (j >= 0 && array[j] > key) {
      if (stopFlag) { insertion_i = i; return; }

      addStep(`Shifting ${array[j]} right`);
      array[j + 1] = array[j];
      showArray([j, j + 1]);
      addTraceFrame(array, i, j, "Shifting");
      await sleep(speed);
      j--;
    }

    array[j + 1] = key;
    addStep(`Placed ${key} at position ${j + 1}`);
    addTraceFrame(array, i, j + 1, "Inserted");
    showArray([j + 1]);
    await sleep(speed);
  }

  addStep("Array is sorted!");
  showArray([], [], array.map((_, i) => i));
  addTraceFrame(array, "-", "-", "✅ Sorted Array");
  insertion_i = 0;
}

async function mergeSortHelper(l, r) {
  if (l >= r || stopFlag) return;

  let m = Math.floor((l + r) / 2);
  await mergeSortHelper(l, m);
  await mergeSortHelper(m + 1, r);

  // merge step
  let left = array.slice(l, m + 1);
  let right = array.slice(m + 1, r + 1);
  let i = 0, j = 0, k = l;

  addStep(`Merging subarrays [${left}] and [${right}]`);
  addTraceFrame([...array], l, r, "Merging");

  while (i < left.length && j < right.length) {
    if (stopFlag) return;

    if (left[i] <= right[j]) {
      array[k++] = left[i++];
    } else {
      array[k++] = right[j++];
    }
    showArray();
    addTraceFrame([...array], l, r, "Merging step");
    await sleep(speed);
  }

  while (i < left.length) {
    array[k++] = left[i++];
    showArray();
    await sleep(speed);
  }

  while (j < right.length) {
    array[k++] = right[j++];
    showArray();
    await sleep(speed);
  }

  addTraceFrame([...array], l, r, "Merged");
}

async function mergeSort() {
  setAlgorithmTitle("Merge Sort");
  clearSteps();
  clearTrace();
  await mergeSortHelper(0, array.length - 1);
  addStep("Array is sorted!");
  showArray([], [], array.map((_, i) => i));
  addTraceFrame(array, "-", "-", "✅ Sorted Array");
}

async function partition(l, r) {
  let pivot = array[r];
  let i = l - 1;
  addStep(`Choosing pivot = ${pivot} at index ${r}`);
  addTraceFrame([...array], l, r, "Pivot chosen");

  for (let j = l; j < r; j++) {
    if (stopFlag) return;

    addStep(`Comparing ${array[j]} with pivot ${pivot}`);
    if (array[j] <= pivot) {
      i++;
      [array[i], array[j]] = [array[j], array[i]];
      addStep(`Swapped ${array[i]} and ${array[j]}`);
      showArray([i, j]);
      addTraceFrame([...array], l, j, "Swapped");
      await sleep(speed);
    }
  }

  [array[i + 1], array[r]] = [array[r], array[i + 1]];
  addStep(`Placed pivot ${pivot} at correct position`);
  showArray([i + 1, r]);
  addTraceFrame([...array], l, r, "Pivot placed");
  return i + 1;
}

async function quickSortHelper(l, r) {
  if (l < r && !stopFlag) {
    let pi = await partition(l, r);
    await quickSortHelper(l, pi - 1);
    await quickSortHelper(pi + 1, r);
  }
}

async function quickSort() {
  setAlgorithmTitle("Quick Sort");
  clearSteps();
  clearTrace();
  await quickSortHelper(0, array.length - 1);
  addStep("Array is sorted!");
  showArray([], [], array.map((_, i) => i));
  addTraceFrame(array, "-", "-", "✅ Sorted Array");
}



// Initial
generateArray();
