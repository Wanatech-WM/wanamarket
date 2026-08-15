/* ============================================================
   WANA MARKET
   FINAL SCRIPT.JS
   PART 1
   SUPABASE INITIALIZATION + HELPERS
============================================================ */


/* ============================================================
   1. SUPABASE CONFIGURATION
============================================================ */

const SUPABASE_URL =
    "https://ehspeiawgtuacuuvmevz.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_0W9mi78uT3NXStwFuAol9Q_rnmzm3jY";


/* ============================================================
   2. CREATE SUPABASE CLIENT
============================================================ */

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );


/* ============================================================
   3. SHOW MESSAGE
============================================================ */

function showMessage(element, message) {

    if (!element) {
        return;
    }

    element.textContent = message;
}


/* ============================================================
   4. ESCAPE HTML
   Prevents user-entered text from becoming HTML.
============================================================ */

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* ============================================================
   5. FORMAT PRICE
============================================================ */

function formatPrice(price) {

    const number =
        Number(price);

    if (Number.isNaN(number)) {
        return "K0.00";
    }

    return "K" +
        number.toLocaleString(
            "en-ZM",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );
}


/* ============================================================
   6. REDIRECT TO BUSINESS LOGIN
============================================================ */

function redirectToLogin() {

    window.location.href =
        "login.html";
}


/* ============================================================
   7. GET CURRENT AUTH USER
============================================================ */

async function getCurrentUser() {

    try {

        const {
            data,
            error
        } =
            await supabaseClient.auth.getUser();


        if (error) {

            console.error(
                "Get user error:",
                error
            );

            return null;
        }


        return data?.user || null;


    } catch (error) {

        console.error(
            "Unexpected getCurrentUser error:",
            error
        );

        return null;
    }
}


/* ============================================================
   8. GET CURRENT BUSINESS
============================================================ */

async function getCurrentBusiness() {

    try {

        const user =
            await getCurrentUser();


        if (!user) {
            return null;
        }


        const {
            data: business,
            error
        } =
            await supabaseClient
                .from("businesses")
                .select("*")
                .eq(
                    "id",
                    user.id
                )
                .maybeSingle();


        if (error) {

            console.error(
                "Business lookup error:",
                error
            );

            return null;
        }


        return business || null;


    } catch (error) {

        console.error(
            "getCurrentBusiness error:",
            error
        );

        return null;
    }
}


/* ============================================================
   9. GET FILE EXTENSION
============================================================ */

function getFileExtension(file) {

    if (!file || !file.name) {
        return "";
    }

    const parts =
        file.name.split(".");


    return parts.length > 1
        ? parts.pop().toLowerCase()
        : "";
}


/* ============================================================
   10. CREATE UNIQUE STORAGE FILE NAME
============================================================ */

function createStorageFileName(file) {

    const extension =
        getFileExtension(file);


    const id =
        crypto.randomUUID();


    return extension
        ? `${id}.${extension}`
        : id;
}




/* ============================================================
   WANA MARKET
   FINAL SCRIPT.JS
   PART 2
   BUSINESS REGISTRATION + LOGIN + LOGOUT
============================================================ */


/* ============================================================
   1. BUSINESS REGISTRATION
============================================================ */

async function registerBusiness(event) {

    event.preventDefault();


    /* --------------------------------------------------------
       GET FORM VALUES
    -------------------------------------------------------- */

    const name =
        document
            .getElementById("businessName")
            ?.value
            .trim();


    const email =
        document
            .getElementById("businessEmail")
            ?.value
            .trim();


    const password =
        document
            .getElementById("businessPassword")
            ?.value;


    const location =
        document
            .getElementById("businessLocation")
            ?.value
            .trim();


    const description =
        document
            .getElementById("businessDescription")
            ?.value
            .trim();


    const message =
        document.getElementById(
            "registerMessage"
        );


    /* --------------------------------------------------------
       VALIDATION
    -------------------------------------------------------- */

    if (!name || !email || !password) {

        showMessage(
            message,
            "Please complete all required fields."
        );

        return;
    }


    if (password.length < 6) {

        showMessage(
            message,
            "Password must be at least 6 characters."
        );

        return;
    }


    showMessage(
        message,
        "Creating business account..."
    );


    try {

        /* ----------------------------------------------------
           CREATE SUPABASE AUTH USER
        ---------------------------------------------------- */

        const {
            data,
            error
        } =
            await supabaseClient.auth.signUp({

                email: email,

                password: password

            });


        if (error) {

            console.error(
                "Registration error:",
                error
            );

            showMessage(
                message,
                error.message
            );

            return;
        }


        const user =
            data?.user;


        if (!user) {

            showMessage(
                message,
                "Account could not be created."
            );

            return;
        }


        /* ----------------------------------------------------
           CREATE BUSINESS PROFILE
        ---------------------------------------------------- */

        showMessage(
            message,
            "Creating your business profile..."
        );


        const {
            error: profileError
        } =
            await supabaseClient
                .from("businesses")
                .insert({

                    id: user.id,

                    name: name,

                    email: email,

                    location:
                        location || null,

                    description:
                        description || null,

                    verified: false,

                    featured: false

                });


        /* ----------------------------------------------------
           BUSINESS PROFILE ERROR
        ---------------------------------------------------- */

        if (profileError) {

            console.error(
                "Business profile error:",
                profileError
            );


            /*
               If the Auth account was created
               but the business record failed,
               show the actual Supabase error.
            */

            showMessage(
                message,
                "Business profile could not be saved: " +
                profileError.message
            );

            return;
        }


        /* ----------------------------------------------------
           SUCCESS
        ---------------------------------------------------- */

        showMessage(
            message,
            "Business account created successfully!"
        );


        console.log(
            "Business account created:",
            user.id
        );


        /* ----------------------------------------------------
           REDIRECT TO DASHBOARD
        ---------------------------------------------------- */

        setTimeout(() => {

            window.location.href =
                "dashboard.html";

        }, 800);


    } catch (error) {

        console.error(
            "Unexpected registration error:",
            error
        );


        showMessage(
            message,
            error.message ||
            "Something went wrong during registration."
        );
    }
}


/* ============================================================
   2. BUSINESS LOGIN
============================================================ */

async function loginBusiness(event) {

    event.preventDefault();


    /* --------------------------------------------------------
       GET LOGIN VALUES
    -------------------------------------------------------- */

    const email =
        document
            .getElementById("loginEmail")
            ?.value
            .trim();


    const password =
        document
            .getElementById("loginPassword")
            ?.value;


    const message =
        document.getElementById(
            "loginMessage"
        );


    /* --------------------------------------------------------
       VALIDATION
    -------------------------------------------------------- */

    if (!email || !password) {

        showMessage(
            message,
            "Enter your email and password."
        );

        return;
    }


    showMessage(
        message,
        "Signing in..."
    );


    try {

        /* ----------------------------------------------------
           SUPABASE LOGIN
        ---------------------------------------------------- */

        const {
            data,
            error
        } =
            await supabaseClient.auth
                .signInWithPassword({

                    email: email,

                    password: password

                });


        if (error) {

            console.error(
                "Login error:",
                error
            );

            showMessage(
                message,
                error.message
            );

            return;
        }


        const user =
            data?.user;


        if (!user) {

            showMessage(
                message,
                "Login failed."
            );

            return;
        }


        /* ----------------------------------------------------
           CHECK BUSINESS PROFILE
        ---------------------------------------------------- */

        showMessage(
            message,
            "Checking business account..."
        );


        const {
            data: business,
            error: businessError
        } =
            await supabaseClient
                .from("businesses")
                .select("id,name")
                .eq(
                    "id",
                    user.id
                )
                .maybeSingle();


        if (businessError) {

            console.error(
                "Business profile check error:",
                businessError
            );

            showMessage(
                message,
                "Login succeeded, but the business profile could not be checked."
            );

            return;
        }


        /* ----------------------------------------------------
           NO BUSINESS PROFILE
        ---------------------------------------------------- */

        if (!business) {

            await supabaseClient.auth.signOut();


            showMessage(
                message,
                "This account is not registered as a business."
            );

            return;
        }


        /* ----------------------------------------------------
           LOGIN SUCCESS
        ---------------------------------------------------- */

        showMessage(
            message,
            "Login successful. Opening dashboard..."
        );


        console.log(
            "Business login successful:",
            business.name
        );


        setTimeout(() => {

            window.location.href =
                "dashboard.html";

        }, 500);


    } catch (error) {

        console.error(
            "Unexpected login error:",
            error
        );


        showMessage(
            message,
            error.message ||
            "Something went wrong while logging in."
        );
    }
}


/* ============================================================
   3. BUSINESS LOGOUT
============================================================ */

async function logoutBusiness() {

    try {

        const {
            error
        } =
            await supabaseClient.auth.signOut();


        if (error) {

            console.error(
                "Logout error:",
                error
            );

            alert(
                "Could not log out."
            );

            return;
        }


        window.location.href =
            "index.html";


    } catch (error) {

        console.error(
            "Unexpected logout error:",
            error
        );

        alert(
            "Something went wrong while logging out."
        );
    }
}


/* ============================================================
   4. MAKE FUNCTIONS AVAILABLE TO HTML
============================================================ */

window.registerBusiness =
    registerBusiness;


window.loginBusiness =
    loginBusiness;


window.logoutBusiness =
    logoutBusiness;


    /* ============================================================
   WANA MARKET
   FINAL SCRIPT.JS
   PART 3
   BUSINESS DASHBOARD + PRODUCTS
============================================================ */


/* ============================================================
   1. LOAD BUSINESS DASHBOARD
============================================================ */

async function loadDashboard() {

    const nameElement =
        document.getElementById(
            "businessName"
        );


    /*
       If businessName doesn't exist,
       this is not the dashboard page.
    */

    if (!nameElement) {
        return;
    }


    try {

        /* ----------------------------------------------------
           GET CURRENT USER
        ---------------------------------------------------- */

        const user =
            await getCurrentUser();


        if (!user) {

            redirectToLogin();

            return;
        }


        /* ----------------------------------------------------
           GET BUSINESS PROFILE
        ---------------------------------------------------- */

        const {
            data: business,
            error
        } =
            await supabaseClient
                .from("businesses")
                .select("*")
                .eq(
                    "id",
                    user.id
                )
                .maybeSingle();


        if (error) {

            console.error(
                "Business profile error:",
                error
            );

            alert(
                "Could not load your business profile."
            );

            return;
        }


        /* ----------------------------------------------------
           CHECK BUSINESS EXISTS
        ---------------------------------------------------- */

        if (!business) {

            await supabaseClient.auth.signOut();


            alert(
                "This account is not registered as a business."
            );


            window.location.href =
                "login.html";


            return;
        }


        /* ----------------------------------------------------
           DISPLAY BUSINESS NAME
        ---------------------------------------------------- */

        const businessName =
            document.getElementById(
                "businessName"
            );


        if (businessName) {

            businessName.textContent =
                business.name ||
                "Business";
        }


        /* ----------------------------------------------------
           DISPLAY BUSINESS EMAIL
        ---------------------------------------------------- */

        const businessEmail =
            document.getElementById(
                "businessEmail"
            );


        if (businessEmail) {

            businessEmail.textContent =
                business.email ||
                user.email ||
                "";
        }


        /* ----------------------------------------------------
           LOAD PRODUCTS
        ---------------------------------------------------- */

        await loadMyProducts(
            user.id
        );


        /* ----------------------------------------------------
           LOAD BUSINESS MESSAGES
        ---------------------------------------------------- */

        if (
            typeof loadBusinessMessages ===
            "function"
        ) {

            await loadBusinessMessages(
                user.id
            );
        }


    } catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );


        alert(
            "Something went wrong while loading the dashboard."
        );
    }
}


/* ============================================================
   2. LOAD BUSINESS PRODUCTS
============================================================ */

async function loadMyProducts(
    businessId
) {

    const container =
        document.getElementById(
            "myProducts"
        );


    const count =
        document.getElementById(
            "productCount"
        );


    /*
       Not on dashboard.
    */

    if (!container) {
        return;
    }


    container.innerHTML =
        "<p>Loading products...</p>";


    try {

        /* ----------------------------------------------------
           GET PRODUCTS
        ---------------------------------------------------- */

        const {
            data: products,
            error
        } =
            await supabaseClient
                .from("products")
                .select("*")
                .eq(
                    "business_id",
                    businessId
                )
                .order(
                    "created_at",
                    {
                        ascending: false
                    }
                );


        /* ----------------------------------------------------
           ERROR
        ---------------------------------------------------- */

        if (error) {

            console.error(
                "Products loading error:",
                error
            );


            container.innerHTML =
                "<p>Could not load your products.</p>";


            if (count) {

                count.textContent =
                    "0 products";
            }


            return;
        }


        /* ----------------------------------------------------
           PRODUCTS ARRAY
        ---------------------------------------------------- */

        const productList =
            products || [];


        /* ----------------------------------------------------
           PRODUCT COUNT
        ---------------------------------------------------- */

        if (count) {

            count.textContent =
                `${productList.length} product${
                    productList.length === 1
                        ? ""
                        : "s"
                }`;
        }


        /* ----------------------------------------------------
           NO PRODUCTS
        ---------------------------------------------------- */

        if (!productList.length) {

            container.innerHTML = `

                <div class="product-placeholder">

                    You haven't published
                    any products yet.

                </div>

            `;

            return;
        }


        /* ----------------------------------------------------
           RENDER PRODUCTS
        ---------------------------------------------------- */

        container.innerHTML =
            productList
                .map(
                    renderDashboardProduct
                )
                .join("");


    } catch (error) {

        console.error(
            "loadMyProducts error:",
            error
        );


        container.innerHTML =
            "<p>Could not load products.</p>";
    }
}


/* ============================================================
   3. RENDER DASHBOARD PRODUCT
============================================================ */

function renderDashboardProduct(
    product
) {

    let media = "";


    /* --------------------------------------------------------
       PRODUCT IMAGE
    -------------------------------------------------------- */

    if (product.image_url) {

        media += `

            <img
                src="${escapeHTML(
                    product.image_url
                )}"
                alt="${escapeHTML(
                    product.name
                )}"
                loading="lazy"
            >

        `;
    }


    /* --------------------------------------------------------
       PRODUCT VIDEO
    -------------------------------------------------------- */

    if (product.video_url) {

        media += `

            <video
                class="product-video"
                controls
                preload="metadata"
            >

                <source
                    src="${escapeHTML(
                        product.video_url
                    )}"
                >

                Your browser does not
                support video.

            </video>

        `;
    }


    /* --------------------------------------------------------
       NO MEDIA
    -------------------------------------------------------- */

    if (!media) {

        media = `

            <div class="product-placeholder">

                No media uploaded

            </div>

        `;
    }


    /* --------------------------------------------------------
       CATEGORY
    -------------------------------------------------------- */

    const category =
        product.category
            ? `

                <div class="product-category">

                    ${escapeHTML(
                        product.category
                    )}

                </div>

              `
            : "";


    /* --------------------------------------------------------
       DESCRIPTION
    -------------------------------------------------------- */

    const description =
        product.description
            ? `

                <p class="product-description">

                    ${escapeHTML(
                        product.description
                    )}

                </p>

              `
            : "";


    /* --------------------------------------------------------
       PRODUCT CARD
    -------------------------------------------------------- */

    return `

        <article
            class="product-card"
            data-product-id="${escapeHTML(
                product.id
            )}"
        >

            <div class="product-media">

                ${media}

            </div>


            <div class="product-card-body">

                <h3>

                    ${escapeHTML(
                        product.name
                    )}

                </h3>


                <div class="product-price">

                    ${formatPrice(
                        product.price
                    )}

                </div>


                ${category}


                ${description}


                <div class="product-actions">

                    <button
                        type="button"
                        class="edit-button"
                        data-edit-product="${escapeHTML(
                            product.id
                        )}"
                    >
                        Edit
                    </button>


                    <button
                        type="button"
                        class="delete-button"
                        data-delete-product="${escapeHTML(
                            product.id
                        )}"
                    >
                        Delete
                    </button>

                </div>

            </div>

        </article>

    `;
}


/* ============================================================
   4. BUSINESS LOGOUT BUTTON
============================================================ */

function setupBusinessLogout() {

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );


    if (!logoutButton) {
        return;
    }


    /*
       Prevent the link from navigating
       away before logoutBusiness() runs.
    */

    logoutButton.addEventListener(
        "click",
        async function(event) {

            event.preventDefault();

            await logoutBusiness();

        }
    );
}


/* ============================================================
   5. OPEN EDIT BUTTON
============================================================ */

function setupProductActions() {

    const productsContainer =
        document.getElementById(
            "myProducts"
        );


    if (!productsContainer) {
        return;
    }


    productsContainer.addEventListener(
        "click",
        function(event) {

            const editButton =
                event.target.closest(
                    "[data-edit-product]"
                );


            const deleteButton =
                event.target.closest(
                    "[data-delete-product]"
                );


            /* ------------------------------------------------
               EDIT
            ------------------------------------------------ */

            if (editButton) {

                const productId =
                    editButton.dataset
                        .editProduct;


                if (
                    typeof openEditProduct ===
                    "function"
                ) {

                    openEditProduct(
                        productId
                    );
                }

                return;
            }


            /* ------------------------------------------------
               DELETE
            ------------------------------------------------ */

            if (deleteButton) {

                const productId =
                    deleteButton.dataset
                        .deleteProduct;


                if (
                    typeof deleteProduct ===
                    "function"
                ) {

                    deleteProduct(
                        productId
                    );
                }
            }

        }
    );
}


/* ============================================================
   6. DASHBOARD INITIALIZATION
============================================================ */

async function initializeBusinessDashboard() {

    /*
       Only run on dashboard.html.
    */

    const dashboard =
        document.getElementById(
            "myProducts"
        );


    if (!dashboard) {
        return;
    }


    await loadDashboard();
}


/* ============================================================
   7. PAGE INITIALIZATION
============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    async function() {

        try {

            /* ----------------------------------------------
               BUSINESS DASHBOARD
            ---------------------------------------------- */

            await initializeBusinessDashboard();


            /* ----------------------------------------------
               LOGOUT
            ---------------------------------------------- */

            setupBusinessLogout();


            /* ----------------------------------------------
               PRODUCT ACTIONS
            ---------------------------------------------- */

            setupProductActions();


        } catch (error) {

            console.error(
                "WANA Market initialization error:",
                error
            );
        }

    }
);



/* ============================================================
   WANA MARKET
   FINAL SCRIPT.JS
   PART 4
   PRODUCT PUBLISHING + SUPABASE STORAGE
============================================================ */


/* ============================================================
   1. PRODUCT FORM INITIALIZATION
============================================================ */

function setupProductForm() {

    const form =
        document.getElementById(
            "productForm"
        );


    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();

            await publishProduct();

        }
    );
}


/* ============================================================
   2. PUBLISH PRODUCT
============================================================ */

async function publishProduct() {

    const message =
        document.getElementById(
            "productMessage"
        );


    const name =
        document.getElementById(
            "productName"
        )?.value.trim();


    const price =
        document.getElementById(
            "productPrice"
        )?.value;


    const category =
        document.getElementById(
            "productCategory"
        )?.value.trim();


    const description =
        document.getElementById(
            "productDescription"
        )?.value.trim();


    const imageInput =
        document.getElementById(
            "productImage"
        );


    const videoInput =
        document.getElementById(
            "productVideo"
        );


    const imageFile =
        imageInput?.files?.[0] || null;


    const videoFile =
        videoInput?.files?.[0] || null;


    /* --------------------------------------------------------
       VALIDATION
    -------------------------------------------------------- */

    if (!name || !price) {

        showMessage(
            message,
            "Please enter the product name and price."
        );

        return;
    }


    if (
        Number(price) < 0
    ) {

        showMessage(
            message,
            "Price cannot be negative."
        );

        return;
    }


    /* --------------------------------------------------------
       FILE SIZE CHECK
    -------------------------------------------------------- */

    if (
        imageFile &&
        imageFile.size >
        10 * 1024 * 1024
    ) {

        showMessage(
            message,
            "Image must be smaller than 10 MB."
        );

        return;
    }


    if (
        videoFile &&
        videoFile.size >
        100 * 1024 * 1024
    ) {

        showMessage(
            message,
            "Video must be smaller than 100 MB."
        );

        return;
    }


    showMessage(
        message,
        "Publishing product..."
    );


    try {

        /* ----------------------------------------------------
           GET CURRENT USER
        ---------------------------------------------------- */

        const user =
            await getCurrentUser();


        if (!user) {

            showMessage(
                message,
                "Please log in again."
            );

            redirectToLogin();

            return;
        }


        /* ----------------------------------------------------
           CHECK BUSINESS PROFILE
        ---------------------------------------------------- */

        const {
            data: business,
            error: businessError
        } =
            await supabaseClient
                .from("businesses")
                .select("id")
                .eq(
                    "id",
                    user.id
                )
                .maybeSingle();


        if (businessError) {

            console.error(
                "Business check error:",
                businessError
            );

            showMessage(
                message,
                "Could not verify your business account."
            );

            return;
        }


        if (!business) {

            showMessage(
                message,
                "Business profile not found."
            );

            return;
        }


        /* ----------------------------------------------------
           UPLOAD IMAGE
        ---------------------------------------------------- */

        let imageUrl = null;


        if (imageFile) {

            imageUrl =
                await uploadProductMedia(
                    imageFile,
                    user.id,
                    "images"
                );


            if (!imageUrl) {

                showMessage(
                    message,
                    "Image upload failed."
                );

                return;
            }
        }


        /* ----------------------------------------------------
           UPLOAD VIDEO
        ---------------------------------------------------- */

        let videoUrl = null;


        if (videoFile) {

            videoUrl =
                await uploadProductMedia(
                    videoFile,
                    user.id,
                    "videos"
                );


            if (!videoUrl) {

                showMessage(
                    message,
                    "Video upload failed."
                );

                return;
            }
        }


        /* ----------------------------------------------------
           SAVE PRODUCT TO DATABASE
        ---------------------------------------------------- */

        const {
            data: product,
            error: productError
        } =
            await supabaseClient
                .from("products")
                .insert({

                    business_id:
                        user.id,

                    name:
                        name,

                    price:
                        Number(price),

                    category:
                        category || null,

                    description:
                        description || null,

                    image_url:
                        imageUrl,

                    video_url:
                        videoUrl

                })
                .select()
                .single();


        /* ----------------------------------------------------
           DATABASE ERROR
        ---------------------------------------------------- */

        if (productError) {

            console.error(
                "Product database error:",
                productError
            );


            /*
               If the database insert failed,
               remove uploaded files so we
               don't leave unused files.
            */

            if (imageUrl) {

                await deleteStorageFile(
                    imageUrl
                );
            }


            if (videoUrl) {

                await deleteStorageFile(
                    videoUrl
                );
            }


            showMessage(
                message,
                "Could not publish the product."
            );

            return;
        }


        /* ----------------------------------------------------
           SUCCESS
        ---------------------------------------------------- */

        console.log(
            "Product published:",
            product
        );


        showMessage(
            message,
            "Product published successfully!"
        );


        /* ----------------------------------------------------
           RESET FORM
        ---------------------------------------------------- */

        const form =
            document.getElementById(
                "productForm"
            );


        if (form) {
            form.reset();
        }


        /* ----------------------------------------------------
           REFRESH PRODUCT LIST
        ---------------------------------------------------- */

        await loadMyProducts(
            user.id
        );


    } catch (error) {

        console.error(
            "Publish product error:",
            error
        );


        showMessage(
            message,
            error.message ||
            "Something went wrong while publishing the product."
        );
    }
}


/* ============================================================
   3. UPLOAD PRODUCT MEDIA
============================================================ */

async function uploadProductMedia(
    file,
    userId,
    folder
) {

    try {

        /* ----------------------------------------------------
           GET FILE EXTENSION
        ---------------------------------------------------- */

        const extension =
            file.name
                .split(".")
                .pop()
                .toLowerCase();


        /* ----------------------------------------------------
           CREATE UNIQUE FILE NAME
        ---------------------------------------------------- */

        const fileName =
            `${crypto.randomUUID()}.${extension}`;


        const filePath =
            `${userId}/${folder}/${fileName}`;


        /* ----------------------------------------------------
           UPLOAD TO STORAGE
        ---------------------------------------------------- */

        const {
            error
        } =
            await supabaseClient
                .storage
                .from("product-media")
                .upload(
                    filePath,
                    file,
                    {
                        cacheControl:
                            "3600",

                        upsert:
                            false,

                        contentType:
                            file.type
                    }
                );


        if (error) {

            console.error(
                "Storage upload error:",
                error
            );

            return null;
        }


        /* ----------------------------------------------------
           GET PUBLIC URL
        ---------------------------------------------------- */

        const {
            data
        } =
            supabaseClient
                .storage
                .from("product-media")
                .getPublicUrl(
                    filePath
                );


        return data?.publicUrl ||
            null;


    } catch (error) {

        console.error(
            "uploadProductMedia error:",
            error
        );

        return null;
    }
}


/* ============================================================
   4. DELETE STORAGE FILE
============================================================ */

async function deleteStorageFile(
    publicUrl
) {

    if (!publicUrl) {
        return;
    }


    try {

        const marker =
            "/storage/v1/object/public/product-media/";


        const index =
            publicUrl.indexOf(
                marker
            );


        if (index === -1) {
            return;
        }


        const filePath =
            decodeURIComponent(
                publicUrl.substring(
                    index +
                    marker.length
                )
            );


        const {
            error
        } =
            await supabaseClient
                .storage
                .from("product-media")
                .remove([
                    filePath
                ]);


        if (error) {

            console.error(
                "Storage delete error:",
                error
            );
        }


    } catch (error) {

        console.error(
            "deleteStorageFile error:",
            error
        );
    }
}


/* ============================================================
   5. CONNECT PRODUCT FORM
============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        setupProductForm();

    }
);


/* ============================================================
   WANA MARKET
   JAVASCRIPT PART 6
   INITIALIZATION
   ============================================================ */


/* ============================================================
   BUSINESS DASHBOARD INITIALIZATION
   ============================================================ */

async function initializeBusinessDashboard() {

    const dashboard =
        document.getElementById("myProducts");

    /*
       If #myProducts does not exist,
       this is not the business dashboard.
    */

    if (!dashboard) {
        return;
    }


    console.log(
        "Initializing business dashboard..."
    );


    try {

        /*
           Make sure the user is logged in
        */

        const {
            data,
            error
        } =
            await supabaseClient.auth.getUser();


        if (error) {

            console.error(
                "Could not get current user:",
                error
            );

            window.location.href =
                "login.html";

            return;
        }


        const user =
            data?.user;


        /*
           No logged-in user
        */

        if (!user) {

            console.log(
                "No user logged in. Redirecting..."
            );

            window.location.href =
                "login.html";

            return;
        }


        console.log(
            "Logged-in user:",
            user.email
        );


        /*
           Load the business dashboard
        */

        await loadDashboard();


        /*
           Setup logout button
        */

        setupBusinessLogout();


        /*
           Setup product form
        */

        setupProductForm();


        /*
           Setup edit/delete buttons
        */

        setupProductActions();


        /*
           Setup edit modal
        */

        setupEditProductModal();


        console.log(
            "Business dashboard initialized successfully."
        );


    } catch (error) {

        console.error(
            "Dashboard initialization error:",
            error
        );

    }
}


/* ============================================================
   WAIT FOR PAGE TO LOAD
   ============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        console.log(
            "WANA Market JavaScript loaded."
        );


        /*
           Initialize dashboard only
           when dashboard.html is open.
        */

        initializeBusinessDashboard();

    }
);

const loginForm =
    document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        loginBusiness
    );

}