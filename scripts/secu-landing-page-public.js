(function( $ ) {
	'use strict';

	/**
	 * All of the code for your public-facing JavaScript source
	 * should reside in this file.
	 *
	 * Note: It has been assumed you will write jQuery code here, so the
	 * $ function reference has been prepared for usage within the scope
	 * of this function.
	 *
	 * This enables you to define handlers, for when the DOM is ready:
	 *
	 * $(function() {
	 *
	 * });
	 *
	 * When the window is loaded:
	 *
	 * $( window ).load(function() {
	 *
	 * });
	 *
	 * ...and/or other possibilities.
	 *
	 * Ideally, it is not considered best practise to attach more than a
	 * single DOM-ready or window-load handler for a particular page.
	 * Although scripts in the WordPress core, Plugins and Themes may be
	 * practising this, we should strive to set a better example in our own work.
	 */


	//// add some animation so the dynamic resizing of Slick slider isn't so disorienting
	function fadeInSlider(){
		$( '.secu-lp-tabbed-slider' ).css( 'opacity', '0' );
		$( '.secu-lp-tabbed-slider' ).delay(500).animate({
			opacity: 1,
		}, 250, function() {
			// Animation complete.
		});
	}

	/* function to make same type items same height on page */
	function equalCardHeights(className){
		let maxHeight = 0;
		$(className).each(function(){
			if ($(this).height() > maxHeight) { maxHeight = $(this).height(); }
		});
		$(className).height(maxHeight);
	}

	/* when changing sliders we need to reset the current */
	function reinitSlick(){
		$('.secu-lp-tabbed-slider').slick("slickGoTo", 0);
		$('.secu-lp-tabbed-slider').slick('refresh');
	}

	/* set up our slick sliders */
	function setSlick(){

		if ($('.secu-lp-tabbed-slider')[0]){
			$('.secu-lp-tabbed-slider').slick({
				autoplay: false,
				dots: true,
				arrows: false,
				infinite: false,
				cssEase: 'ease-out',
				fade: false,
				speed: 750,
				responsive: [
					{
						breakpoint: 2500,
						settings: {
							slidesToShow: 2.5,
							slidesToScroll: 1,
						}
					},
					{
						breakpoint: 769,
						settings: {
							slidesToShow: 2,
							slidesToScroll: 2
						}
					},
					{
						breakpoint: 480,
						settings: {
							slidesToShow: 1,
							slidesToScroll: 1
						}
					}
					// You can unslick at a given breakpoint now by adding:
					// settings: "unslick"
					// instead of a settings object
				]
			});
			equalCardHeights('.slider-card-inner' );

			fadeInSlider();
		}

		if ($('.secu-lp-review-slider')[0]){
			$('.secu-lp-review-slider').slick({
				autoplay: false,
				dots: true,
				arrows: false,
				infinite: false,
				cssEase: 'ease-out',
				fade: false,
				speed: 750,
				responsive: [
					{
						breakpoint: 2500,
						settings: {
							slidesToShow: 2.1,
							slidesToScroll: 1,
						}
					},
					{
						breakpoint: 769,
						settings: {
							slidesToShow: 2,
							slidesToScroll: 2
						}
					},
					{
						breakpoint: 480,
						settings: {
							slidesToShow: 1,
							slidesToScroll: 1
						}
					}
					// You can unslick at a given breakpoint now by adding:
					// settings: "unslick"
					// instead of a settings object
				]
			});

			equalCardHeights('.slide-review-inner' );

		}

	}

	function fadeInCards( sectionID, parentID ){
		/// fix heights so there isn't a jump up and down
		let washeight = $( '#' + sectionID + ' .tab-content').height();
		$( '#' + sectionID + ' .tab-content').height(washeight);
		/// remove current active
		$( '#' + sectionID + ' .tab-pane').each(function(i) {
			$(this).removeClass( 'active' );
		});
		/// add new active
		$(parentID).addClass('active');

		fadeInSlider();
		$( parentID + ' .slider-card').each(function(i) {
			$(this).hide();
			$(this).delay(500 * i + 500).fadeIn(750);
		});
		equalCardHeights('.slider-card-inner' );
	}

	$(window).load(function() {

		///// fade in selected tab to make transition less jarring
		$( ".secu-landing-page .tab-icon" ).click(function(e) {

			let sectionID = $(this).parent().closest('div[id]').attr("id");

			/// remove all actives from tab icons
			$( '#' + sectionID + ' .tab-icon a').each(function(i) {
				$(this).removeClass( 'active' );
			});

			$(this).children('a').addClass( 'active' );

			let elmId = $(this).children('a').attr("id");
			let numDash = elmId.indexOf('-');
			let baseWord = elmId.substring(0, numDash);
			let targetContent = '#' + baseWord + '-content';

			fadeInCards( sectionID, targetContent );
			setTimeout(function(){ reinitSlick(); }, 500);
			e.preventDefault();
		});

		setSlick();

		///// catch on-page menus and smooth scroll
		/***** https://css-tricks.com/snippets/jquery/smooth-scrolling/  ***/
		//		Select all links with hashes
		$('#site-navigation a[href*="#"], .jumbotron a[href*="#"]')
			// Remove links that don't actually link to anything
			.not('[href="#"]')
			.not('[href="#0"]')
			.click(function(event) {
				// On-page links
				if (
					location.pathname.replace(/^\//, '') == this.pathname.replace(/^\//, '')
					&&
					location.hostname == this.hostname
				) {
					// Figure out element to scroll to
					var target = $(this.hash);
					target = target.length ? target : $('[name=' + this.hash.slice(1) + ']');
					// Does a scroll target exist?
					if (target.length) {
						// Only prevent default if animation is actually gonna happen
						event.preventDefault();
						let varMasthead = $( '#masthead' ).height();
						$('html, body').animate({
							scrollTop: target.offset().top - ( varMasthead - 3 )
						}, 1000, function() {
							// Callback after animation
							// Must change focus!
							var $target = $(target - varMasthead);
							$target.focus();
							if ($target.is(":focus")) { // Checking if the target was focused
								return false;
							} else {
								$target.attr('tabindex','-1'); // Adding tabindex for elements not focusable
								$target.focus(); // Set focus again
							};
						});
					}
				}
			});

		/***** http://jsfiddle.net/mekwall/up4nu/ ****/

		if ($('.landing-page-navigation')[0]) {

			let varMastheadHeight = $( '.landing-page-site-header' ).height();
			$('#content').css( 'margin-top', varMastheadHeight );
			// Cache selectors
			let lastId,
				topMenu = $("#site-navigation"),
				topMenuHeight = $("#masthead").outerHeight() + 15,
				// All list items
				menuItems = topMenu.find("a"),
				// Anchors corresponding to menu items
				scrollItems = menuItems.map(function () {
					let item = $($(this).attr("href"));
					if (item.length) {
						return item;
					}
				});

			// Bind to scroll
			$(window).scroll(function () {
				// Get container scroll position
				//var fromTop = $(this).scrollTop()+topMenuHeight;
				var fromTop = $(this).scrollTop() + topMenuHeight;
				// Get id of current scroll item
				var cur = scrollItems.map(function () {
					if ($(this).offset().top < fromTop)
						return this;
				});
				// Get the id of the current element
				cur = cur[cur.length - 1];
				var id = cur && cur.length ? cur[0].id : "";
				if (lastId !== id) {
					lastId = id;
					// Set/remove active class
					menuItems
						.parent().removeClass("active")
						.end().filter("[href='#" + id + "']").parent().addClass("active");
				}
			});

		}else{
			//console.log( 'not a landing page nav' );
		}

		//// toggle mobile hamburger
		$('.main-navigation').on('click', function () {
			$(".main-navigation").toggleClass("toggled");
			$(".bars-container").toggleClass("change");
		});

	});




	if ($('.secu-landing-page')[0]) {

		let container, button, menu, links, i, len;

		container = document.getElementById( 'site-navigation' );
		if ( ! container ) {
			return;
		}

		//button = container.getElementsByTagName( 'button' )[0];
		button = container.getElementsByTagName( 'menu-item' )[0];
		if ( 'undefined' === typeof button ) {
			return;
		}

		menu = container.getElementsByTagName( 'ul' )[0];

		// Hide menu toggle button if menu is empty and return early.
		if ( 'undefined' === typeof menu ) {
			button.style.display = 'none';
			return;
		}

		menu.setAttribute( 'aria-expanded', 'false' );
		if ( -1 === menu.className.indexOf( 'nav-menu' ) ) {
			menu.className += ' nav-menu';
		}

		button.onclick = function() {
			console.log( 'onclick' );
			if ( -1 !== container.className.indexOf( 'toggled' ) ) {
				container.className = container.className.replace( ' toggled', '' );
				button.setAttribute( 'aria-expanded', 'false' );
				menu.setAttribute( 'aria-expanded', 'false' );
			} else {
				container.className += ' toggled';
				button.setAttribute( 'aria-expanded', 'true' );
				menu.setAttribute( 'aria-expanded', 'true' );
			}
		};

		// Get all the link elements within the menu.
		links    = menu.getElementsByTagName( 'a' );

		// Each time a menu link is focused or blurred, toggle focus.
		for ( i = 0, len = links.length; i < len; i++ ) {
			links[i].addEventListener( 'focus', toggleFocus, true );
			links[i].addEventListener( 'blur', toggleFocus, true );
		}

		/**
		 * Sets or removes .focus class on an element.
		 */
		function toggleFocus() {
			let self = this;

			// Move up through the ancestors of the current link until we hit .nav-menu.
			while ( -1 === self.className.indexOf( 'nav-menu' ) ) {

				// On li elements toggle the class .focus.
				if ( 'li' === self.tagName.toLowerCase() ) {
					if ( -1 !== self.className.indexOf( 'focus' ) ) {
						self.className = self.className.replace( ' focus', '' );
					} else {
						self.className += ' focus';
					}
				}

				self = self.parentElement;
			}
		}

		/**
		 * Toggles `focus` class to allow submenu access on tablets.
		 */
		( function( container ) {
			let touchStartFn, i,
				parentLink = container.querySelectorAll( '.menu-item-has-children > a, .page_item_has_children > a' );

			if ( 'ontouchstart' in window ) {
				touchStartFn = function( e ) {
					let menuItem = this.parentNode, i;

					if ( ! menuItem.classList.contains( 'focus' ) ) {
						e.preventDefault();
						for ( i = 0; i < menuItem.parentNode.children.length; ++i ) {
							if ( menuItem === menuItem.parentNode.children[i] ) {
								continue;
							}
							menuItem.parentNode.children[i].classList.remove( 'focus' );
						}
						menuItem.classList.add( 'focus' );
					} else {
						menuItem.classList.remove( 'focus' );
					}
				};

				for ( i = 0; i < parentLink.length; ++i ) {
					parentLink[i].addEventListener( 'touchstart', touchStartFn, false );
				}
			}

		}( container ) );
	}

})( jQuery );





window.onload = function(){
	jQuery( "i.fa-angle-down" ).wrap("<a class='block-a' href='#'></a>");
};

///// 1.2.0 the main mobile nav open/close
function changeState(x) { //// triggered by bars-container in header.php
	x.classList.toggle("change");
	if( jQuery('#site-navigation').hasClass('toggled')){
		jQuery('#site-navigation').removeClass('toggled');
	}else{
		jQuery('#site-navigation').addClass('toggled');
	}
}

if (jQuery('.landing-page-navigation')[0]) {
	/// 1.2.0 larger scree hover actions
	let screenWidth = screen.width;

	jQuery("li.menu-item-has-children").mouseover(function () {
		screenWidth = screen.width;
		if (screenWidth > 1099) {
			let x = jQuery(this);
			jQuery(x).find('.sub-menu').addClass('toggled');
		}

	});

	jQuery("li.menu-item-has-children").mouseout(function () {
		screenWidth = screen.width;
		if (screenWidth > 1099) {
			let x = jQuery(this);
			jQuery(x).find('.sub-menu').removeClass('toggled');
		}
	});

	///// 1.2.0 mobile click to open submenus
	jQuery("li.menu-item-has-children a i.fa-angle-down").click(function (e) {
		screenWidth = screen.width;
		e.preventDefault();
		e.stopPropagation();
		let x = jQuery(this).parent().parent().parent();
		if (screenWidth < 1100) {
			jQuery("li.menu-item-has-children").each(function () {
				jQuery(this).find('.sub-menu').removeClass('toggled');
			});
			jQuery(x).find('.sub-menu').addClass('toggled');
		}
	});

}
