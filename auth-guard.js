
// PADHAI - AUTHENTICATION GUARD


(function () {

    const token = localStorage.getItem('padhai_token');

    // Check whether JWT token exists
    if (!token) {
        alert('Please login to access PadhAI.');
        window.location.replace('index.html');
        return;
    }

    // Verify token with backend
    async function verifyUser() {

        try {

            const response = await fetch(
                'http://localhost:8080/api/auth/me',
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Session expired or invalid.');
            }

            // Token is valid
            const logoutButton = document.querySelector('.logout-btn');

            if (logoutButton) {

                logoutButton.addEventListener('click', function (e) {

                    e.preventDefault();

                    const confirmLogout = confirm(
                        'Are you sure you want to sign out of PadhAI?'
                    );

                    if (confirmLogout) {

                        localStorage.removeItem('padhai_token');
                        localStorage.removeItem('padhai_logged_in');
                        localStorage.removeItem('padhai_demo_user');

                        window.location.replace('index.html');

                    }

                });

            }

        } catch (error) {

            localStorage.removeItem('padhai_token');
            localStorage.removeItem('padhai_logged_in');
            localStorage.removeItem('padhai_demo_user');

            alert('Your session has expired. Please login again.');

            window.location.replace('index.html');

        }

    }

    verifyUser();

})();