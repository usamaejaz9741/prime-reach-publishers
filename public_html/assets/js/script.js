(function ($) {

    "use strict";

    var $mainHeader = $('.main-header');
    var $scrollTop = $('.scroll-top');

    function headerStyle() {
        if ($mainHeader.length) {
            var windowpos = $(window).scrollTop();
            if (windowpos >= 100) {
                $mainHeader.addClass('fixed-header');
                $scrollTop.addClass('open');
            } else {
                $mainHeader.removeClass('fixed-header');
                $scrollTop.removeClass('open');
            }
        }
    }

    headerStyle();

    $(document).ready(function () {
        
        
        // ## Dropdown menu
        var mobileWidth = 992;
        var navcollapse = $('.navigation li.dropdown');

        navcollapse.hover(function () {
            if ($(window).innerWidth() >= mobileWidth) {
                $(this).children('ul').stop(true, false, true).slideToggle(300);
                $(this).children('.megamenu').stop(true, false, true).slideToggle(300);
                var isOpen = $(this).children('ul').is(':visible');
                $(this).attr('aria-expanded', isOpen ? 'true' : 'false');
            }
        });
        
        // ## Submenu Dropdown Toggle
        if ($('.main-header .navigation li.dropdown ul').length) {
            $('.main-header .navigation li.dropdown').append('<div class="dropdown-btn"><span class="far fa-angle-down"></span></div>');

            //Dropdown Button
            $('.main-header .navigation li.dropdown .dropdown-btn').on('click', function () {
                $(this).prev('ul').slideToggle(500);
                $(this).prev('.megamenu').slideToggle(800);
            });
            
            //Disable dropdown parent link
            // $('.navigation li.dropdown > a').on('click', function (e) {
            //     e.preventDefault();
            // });
        }
        
        // Submenu Dropdown Toggle
        if ($('.main-header .main-menu').length) {
            $('.main-header .main-menu .navbar-toggle').click(function () {
                $(this).closest('.main-menu').find('li.dropdown > ul').slideUp(300);
            $(this).closest('.main-menu').find('li.dropdown').attr('aria-expanded', 'false');
            });
        }

        // Keyboard navigation for dropdown menus
        $('.navigation li.dropdown > a').on('keydown', function (e) {
            var $parent = $(this).parent();
            var $submenu = $parent.children('ul');
            if (!$submenu.length) return;

            if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                $submenu.stop(true, true).slideDown(300);
                $parent.attr('aria-expanded', 'true');
                $submenu.find('a').first().focus();
            }
        });

        $('.navigation li.dropdown ul a').on('keydown', function (e) {
            var $item = $(this).parent();
            var $submenu = $item.parent();
            var $items = $submenu.find('a');
            var idx = $items.index(this);

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    if (idx < $items.length - 1) $items.eq(idx + 1).focus();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    if (idx > 0) {
                        $items.eq(idx - 1).focus();
                    } else {
                        $submenu.stop(true, true).slideUp(300);
                        $submenu.parent().attr('aria-expanded', 'false');
                        $submenu.parent().children('a').focus();
                    }
                    break;
                case 'Escape':
                    e.preventDefault();
                    $submenu.stop(true, true).slideUp(300);
                    $submenu.parent().attr('aria-expanded', 'false');
                    $submenu.parent().children('a').focus();
                    break;
                case 'Tab':
                    if (e.shiftKey && idx === 0) {
                        $submenu.stop(true, true).slideUp(300);
                        $submenu.parent().attr('aria-expanded', 'false');
                    } else if (!e.shiftKey && idx === $items.length - 1) {
                        $submenu.stop(true, true).slideUp(300);
                        $submenu.parent().attr('aria-expanded', 'false');
                    }
                    break;
            }
        });
        
        
        // ## Video Popup
        if ($('.video-play').length) {
            $('.video-play').magnificPopup({
                type: 'video',
            });
        }
        
        
        // ## Testimonials Seven Slider
        if ($('.testi-slider-seven').length) {
            $('.testi-slider-seven').slick({
                autoplay: true,
                autoplaySpeed: 5000,
                slidesToShow: 1,
                slidesToScroll: 1,
                infinite: true,
                initialSlide: 1,
                arrows: true,
                dots: false,
                prevArrow: '.testi-prev',
                nextArrow: '.testi-next',
            });
        }
        
        
        // ## Testimonials Nine Slider
        if ($('.testi-slider-nine').length) {
            $('.testi-slider-nine').slick({
                autoplay: true,
                autoplaySpeed: 5000,
                slidesToShow: 3,
                slidesToScroll: 1,
                infinite: true,
                initialSlide: 1,
                arrows: false,
                dots: true,
                responsive: [
                    {
                        breakpoint: 1200,
                        settings: {
                            slidesToShow: 2,
                        }
                    },
                    {
                        breakpoint: 991,
                        settings: {
                            slidesToShow: 1,
                        }
                    }
                ]
            });
        }
        
        
        // ## Coming Soon CountDown //
        if ($('.coming-soon-wrap').length !== 0) {
            const second = 1000;
            const minute = 60 * second;
            const hour = 60 * minute;
            const day = 24 * hour;
            const countDown = new Date('December 31, 2026 23:59:59').getTime();
            let timerId = null;

            const setText = (id, value) => {
                const el = document.getElementById(id);
                if (el) el.innerText = String(value);
            };

            const showLaunched = () => {
                setText('days', 0);
                setText('hours', 0);
                setText('minutes', 0);
                setText('seconds', 0);
                const wrap = document.querySelector('.coming-soon-wrap');
                if (wrap) {
                    wrap.innerHTML = '<li><span>We are live!</span></li>';
                }
            };

            const tick = () => {
                const distance = countDown - Date.now();
                if (distance <= 0) {
                    if (timerId !== null) clearInterval(timerId);
                    showLaunched();
                    return;
                }
                setText('days',    Math.floor(distance / day));
                setText('hours',   Math.floor((distance % day) / hour));
                setText('minutes', Math.floor((distance % hour) / minute));
                setText('seconds', Math.floor((distance % minute) / second));
            };

            tick();
            if (countDown - Date.now() > 0) {
                timerId = setInterval(tick, second);
            }
        }
        
        
        /* ## Fact Counter + Text Count - Our Success */
        if ($('.counter-text-wrap').length) {
            $('.counter-text-wrap').appear(function () {
                
                var $t = $(this),
                    n = $t.find(".count-text").attr("data-stop"),
                    r = parseInt($t.find(".count-text").attr("data-speed"), 10);

                if (!$t.hasClass("counted")) {
                    $t.addClass("counted");
                    $({
                        countNum: $t.find(".count-text").text()
                    }).animate({
                        countNum: n
                    }, {
                        duration: r,
                        easing: "linear",
                        step: function () {
                            $t.find(".count-text").text(Math.floor(this.countNum));
                        },
                        complete: function () {
                            $t.find(".count-text").text(this.countNum);
                        }
                    });
                }

            }, {
                accY: 0
            });
        }
        
        
        // ## Scroll to Top
        if ($('.scroll-to-target').length) {
            $(".scroll-to-target").on('click', function () {
                var target = $(this).attr('data-target');
                var $el = $(target);
                if ($el.length) {
                    $('html, body').animate({
                        scrollTop: $el.offset().top
                    }, 1000);
                }
            });
        }
        
        
        // ## AOS Animation
        if (typeof AOS !== 'undefined') {
            var prefersReducedMotion = window.matchMedia
                && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            AOS.init({
                once: true,
                duration: prefersReducedMotion ? 0 : 1000,
                offset: 50,
                disable: prefersReducedMotion
            });
        }
        
 
    });
    
    
    /* ==========================================================================
       When document is resize, do
    ========================================================================== */

    $(window).on('resize', function () {
        var navcollapse = $('.navigation li.dropdown');
        navcollapse.children('ul').hide();
        navcollapse.children('.megamenu').hide();

    });


    /* ==========================================================================
       When document is scroll, do
    ========================================================================== */

    var scrollTicking = false;
    $(window).on('scroll', function () {
        if (!scrollTicking) {
            window.requestAnimationFrame(function () {
                headerStyle();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    });

    /* ==========================================================================
       When document is loaded, do
    ========================================================================== */

    // ## Preloader with timeout fallback
    var $preloader = $('.preloader');
    if ($preloader.length) {
        $(window).on('load', function () {
            $preloader.delay(200).fadeOut(500);
        });
        setTimeout(function () {
            $preloader.fadeOut(500);
        }, 8000);
    }

})(window.jQuery);
