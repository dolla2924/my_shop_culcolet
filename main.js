// Get references to all necessary HTML elements
const titleInput = document.getElementById('title');
const serialInput = document.getElementById('serial'); // Serial Number input
const priceInput = document.getElementById('price');
const totalDisplay = document.getElementById('total'); // Displays single item price
const countInput = document.getElementById('count');
const submitButton = document.getElementById('submit');
const searchInput = document.getElementById('search');
const searchTitleButton = document.getElementById('searchTitle'); // Only search by title button remains
const tbody = document.getElementById('tbody');
const deleteAllBtnDiv = document.getElementById('deleteAllBtn');

// Global variables
let dataPro; // Array to store product objects
let mood = 'create'; // To track if the current operation is 'create' or 'update'
let tmp; // To store the index of the product being updated
let searchMood = 'title'; // Default search mood (only title search remains)

// --- 1. Get Price Function (Simplified) ---
/**
 * Displays the price of the item.
 * Updates the total display element with the price input value.
 */
function getTotal() {
    const price = parseFloat(priceInput.value); // Get price as a number

    if (!isNaN(price) && price > 0) { // Check if it's a valid positive number
        totalDisplay.innerHTML = price.toFixed(2); // Display with 2 decimal places
        totalDisplay.style.backgroundColor = '#28a745'; // Green background for valid price
    } else {
        totalDisplay.innerHTML = 0; // Reset total if price is invalid or empty
        totalDisplay.style.backgroundColor = '#dc3545'; // Red background if price is invalid
    }
}

// Attach input event listener to price input to call getTotal()
priceInput.addEventListener('input', getTotal);

// --- Initialize dataPro from Local Storage or as an empty array ---
// Check if 'product' item exists in local storage
if (localStorage.product != null) {
    dataPro = JSON.parse(localStorage.product); // Parse stored string back to array
} else {
    dataPro = []; // Initialize as empty array if no data found
}

// --- 2. Create Product / Update Product Function ---
/**
 * Handles the creation or updating of a product.
 * Gathers input values, creates product objects, and manages data storage.
 */
submitButton.onclick = function () {
    // Create a product object from current input values
    let newPro = {
        title: titleInput.value.toLowerCase(), // Convert to lowercase for consistent search
        serial: serialInput.value, // Serial Number
        price: priceInput.value,
    };

    // Basic validation: ensure required fields are not empty
    if (titleInput.value !== '' && serialInput.value !== '' && priceInput.value !== '') {
        // Ensure price is a valid number
        if (isNaN(parseFloat(priceInput.value))) {
            console.log("Price must be a valid number.");
            return; // Stop function if price is not a number
        }

        if (mood === 'create') {
            // If in 'create' mood, handle product count
            const count = parseInt(countInput.value) || 1; // Default to 1 if count is empty or invalid
            if (count > 0 && count < 101) { // Limit count to 100 for performance/data sanity
                for (let i = 0; i < count; i++) {
                    dataPro.push({ ...newPro }); // Push a copy of newPro for each count
                }
            } else {
                console.log("Count must be between 1 and 100.");
                return;
            }
        } else {
            // If in 'update' mood, update the existing product at 'tmp' index
            dataPro[tmp] = newPro;
            mood = 'create'; // Reset mood to 'create' after update
            submitButton.innerHTML = 'Create'; // Change button text back to 'Create'
            countInput.style.display = 'block'; // Show count input again
        }
        clearInputs(); // Clear input fields after creation/update
    } else {
        console.log("Please fill all required fields (Title, Serial Number, Price).");
    }

    saveLocalStorage(); // Save data to local storage
    readProducts(); // Refresh the table display
};

// --- 3. Save Data to Local Storage ---
/**
 * Saves the current products array (dataPro) to local storage.
 */
function saveLocalStorage() {
    localStorage.setItem('product', JSON.stringify(dataPro)); // Convert array to string before saving
}

// --- 4. Clear Input Fields ---
/**
 * Clears all input fields and resets the price display.
 */
function clearInputs() {
    titleInput.value = '';
    serialInput.value = ''; // Clear serial number input
    priceInput.value = '';
    countInput.value = '';
    totalDisplay.innerHTML = 0;
    totalDisplay.style.backgroundColor = '#dc3545'; // Reset price display background color
}

// --- 5. Read / Display Products ---
/**
 * Reads product data from dataPro array and displays it in the table.
 * Also manages the "Delete All" button visibility.
 */
function readProducts() {
    let table = '';
    // Loop through dataPro to create table rows
    for (let i = 0; i < dataPro.length; i++) {
        table += `
            <tr>
                <td data-label="ID">${i + 1}</td>
                <td data-label="Title">${dataPro[i].title}</td>
                <td data-label="Serial No.">${dataPro[i].serial}</td>
                <td data-label="Price">${dataPro[i].price}</td>
                <td data-label="Update"><button onclick="updateProduct(${i})" id="update">Update</button></td>
                <td data-label="Delete"><button onclick="deleteProduct(${i})" id="delete">Delete</button></td>
            </tr>
        `;
    }
    tbody.innerHTML = table; // Insert generated table rows into tbody

    // Manage "Delete All" button visibility
    if (dataPro.length > 0) {
        deleteAllBtnDiv.innerHTML = `
            <button onclick="deleteAll()">Delete All (${dataPro.length})</button>
        `;
    } else {
        deleteAllBtnDiv.innerHTML = ''; // Hide button if no products
    }
}

// Call readProducts() on page load to display any existing data
readProducts();

// --- 6. Delete a Single Product ---
/**
 * Deletes a product from the dataPro array at the specified index.
 * @param {number} i - The index of the product to delete.
 */
function deleteProduct(i) {
    dataPro.splice(i, 1); // Remove 1 element at index i
    saveLocalStorage(); // Update local storage
    readProducts(); // Refresh table display
}

// --- 7. Delete All Products ---
/**
 * Clears all products from dataPro and local storage.
 */
function deleteAll() {
    localStorage.clear(); // Clear all items from local storage
    dataPro.splice(0); // Remove all elements from dataPro array
    readProducts(); // Refresh table display
}

// --- 8. Update Product ---
/**
 * Fills the input fields with the data of the product to be updated.
 * Changes the submit button to 'Update' mode.
 * @param {number} i - The index of the product to update.
 */
function updateProduct(i) {
    titleInput.value = dataPro[i].title;
    serialInput.value = dataPro[i].serial; // Set serial number input
    priceInput.value = dataPro[i].price;
    getTotal(); // Recalculate total (now just price) for the updated product
    countInput.style.display = 'none'; // Hide count input during update

    submitButton.innerHTML = 'Update'; // Change button text
    mood = 'update'; // Set mood to 'update'
    tmp = i; // Store the index of the product being updated
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top for easier editing
}

// --- 9. Search Functionality ---
/**
 * Sets the search mood (always by title now).
 * @param {string} id - The ID of the clicked search button ('searchTitle').
 */
function getSearchMood(id) {
    // Only search by title remains
    searchMood = 'title';
    searchInput.placeholder = `Search by ${searchMood}`;
    searchInput.focus();
    searchInput.value = ''; // Clear search input when changing mood
    readProducts(); // Display all products when changing search mood
}

// Attach click listener to search by title button (only one remains)
searchTitleButton.onclick = function () { getSearchMood('searchTitle'); };

/**
 * Performs the search operation based on the current search mood (always title) and input value.
 * Updates the table with filtered results.
 * @param {string} value - The search query.
 */
function searchData(value) {
    let table = '';
    // Loop through dataPro to find matching products
    for (let i = 0; i < dataPro.length; i++) {
        // Only search by title remains
        const matchesTitle = dataPro[i].title.includes(value.toLowerCase());

        if (matchesTitle) {
            table += `
                <tr>
                    <td data-label="ID">${i + 1}</td>
                    <td data-label="Title">${dataPro[i].title}</td>
                    <td data-label="Serial No.">${dataPro[i].serial}</td>
                    <td data-label="Price">${dataPro[i].price}</td>
                    <td data-label="Update"><button onclick="updateProduct(${i})" id="update">Update</button></td>
                    <td data-label="Delete"><button onclick="deleteProduct(${i})" id="delete">Delete</button></td>
                </tr>
            `;
        }
    }
    tbody.innerHTML = table; // Update table with search results
}

// Attach input event listener to search input for real-time search
searchInput.addEventListener('input', function() {
    searchData(this.value);
});

// Initial call to readProducts to display any existing data on page load
readProducts();
