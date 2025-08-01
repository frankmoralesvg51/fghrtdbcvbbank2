document.addEventListener('DOMContentLoaded', function(event) {
        /**
         * checks URL for value. If there, checks to see if matching product already has been updated. If not, update it with "Wizard" for tracking
         */
        function checkURLForWizardRef() {
            let params = new URLSearchParams(location.search);
            let trackingID = params.get('wizard_ref');
            if ( trackingID ) {
                let cleanTrackingID = trackingID.replace(/\/+$/, '');
            	let dataAttribute = cleanTrackingID;
            	let dataWizardAffected = $(`a[data-wizard-listener=${dataAttribute}]`);
                jQuery( dataWizardAffected ).addClass( "gtag_wizard_external_click" );
            }
        }
        checkURLForWizardRef();
});
