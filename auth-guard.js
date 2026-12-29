// CHECK USER LOGIN STATUS

(function () {

    const isLoggedIn = localStorage.getItem('padhai_logged_in');

    if (isLoggedIn !== 'true') {

        alert('Please login to access PadhAI.');

        window.location.replace('index.html');

        return;

    }


    // LOGOUT FUNCTIONALITY

    const logoutButton = document.querySelector('.logout-btn');

    if (logoutButton) {

        logoutButton.addEventListener('click', function (e) {

            e.preventDefault();

            const confirmLogout = confirm(
                'Are you sure you want to sign out of PadhAI?'
            );

            if (confirmLogout) {

                localStorage.removeItem('padhai_logged_in');

                window.location.replace('index.html');

            }

        });

    }

})();