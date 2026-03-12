// @todo: напишите здесь код парсера

function parsePage() {

    function getImages(pictures) {
        const images = [];

        // Остальные изображения (миниатюры), кроме основной
        pictures.forEach(element => {
            if (element.alt !== 'preview') {
                images.push({
                    preview: element.src,
                    full: element.dataset.src,
                    alt: element.alt
                });
            }
        });

        return images;
    }

    function getCurrencySymbol(symbol){
        let currencyCode;
        switch (symbol) {
            case '₽':
                currencyCode = 'RUB';
                break;
            case '$':
                currencyCode = 'USD';
                break;
            case '€':
                currencyCode = 'EUR';
                break;
            default:
                currencyCode = 'UNKNOWN';
        }

        return currencyCode;
    }

    function getProduct(products) {
        const suggestedProducts = [];
        products.forEach(element => {
            const priceText = element.querySelector('b').textContent.trim();
            const currencySymbol = priceText[0];
            suggestedProducts.push({
                name: element.querySelector('h3').textContent,
                description: element.querySelector('p').textContent,
                image: element.querySelector('img').src,
                price: priceText.replace(/[^\d]/g, ''),
                currency: getCurrencySymbol(currencySymbol)
            })
        });

        return suggestedProducts;
    }

    function getReviews(reviews) {
        const reviewsArray = [];
        reviews.forEach(element => {
            reviewsArray.push({
                rating: element.querySelectorAll('.rating .filled').length,
                author: {
                    avatar: element.querySelector('.author img').src,
                    name: element.querySelector('.author span').textContent
                },
                title: element.querySelector(".title").textContent,
                description: element.querySelector('p').textContent,
                date: element.querySelector('.author i').textContent.replace(/\//g, '.')
            })
        })

        return reviewsArray;
    }

    function getProperties(elements){
        const properties = {};
        elements.forEach(element => {
            const spans = element.querySelectorAll('span');
            const key = spans[0].textContent.trim();
            const value = spans[1].textContent.trim();
            properties[key] = value;
        });

        return properties;
    }


    //meta данные
    const lang = document.querySelector('html').lang;

    const title = document.title.split('—')[0].trim();

    const keyWordsMeta = document.querySelector('meta[name="keywords"]');
    const keyWords = keyWordsMeta.content.split(',')
    .map((word) => word.trim()); 

    const descriptionMeta = document.querySelector('meta[name="description"]');
    const description = descriptionMeta.content.trim();

    const ogTags = document.querySelectorAll('meta[property^="og:"]');
    const og = {};
    ogTags.forEach(tag => {
        const key = tag.getAttribute('property').replace('og:', '');
        let value = tag.content;
        if (key === 'title') {
            value = value.split('—')[0].trim();
        }
        og[key] = value;
    });

    //id товара
    const productId = document.querySelector('.product').dataset.id;

    //изображения массив 
    const pictures = document.querySelectorAll('.product img');
    const imagesArray = getImages(pictures);

    //статус лайка
    const like = document.querySelector('.like');
    const likeStatus = like.classList.contains('active');

    //название товара
    const productTitle = document.querySelector('h1').textContent.trim();

    //Массивы бирок, категорий и скидок
    const tagObject = {
        category: Array.from(document.querySelectorAll('.tags .green'))
                    .map(span => span.textContent.trim()),
        label: Array.from(document.querySelectorAll('.tags .blue'))
                    .map(span => span.textContent.trim()),
        discount: Array.from(document.querySelectorAll('.tags .red'))
                    .map(span => span.textContent.trim())
    };

    const priceDiv = document.querySelector('.price');
    //Цена товара с учётом скидки
    const priceWithDiscount = parseInt(priceDiv.firstChild.textContent.replace(/[^\d]/g, '').trim());
    //Цена товара без скидки 
    const priceWithoutDiscount = parseInt(priceDiv.querySelector('span')?.textContent.replace(/[^\d]/g, '').trim());
    
    //размер скидки в рублях
    const discount = priceWithoutDiscount - priceWithDiscount;

    //Размер скидки в %.
    let discountPercent = 0;
    if (priceWithoutDiscount) {
        discountPercent = `${
            (((parseInt(priceWithoutDiscount, 10) - parseInt(priceWithDiscount, 10)) 
            / parseInt(priceWithoutDiscount, 10)) * 100).toFixed(2)
        }%`;
    }

    //Валюта 
    const currencySymbol = priceDiv.firstChild.textContent.trim()[0];
    const currency = getCurrencySymbol(currencySymbol);

    //Свойства товара
    const liElements = document.querySelectorAll('.properties li');
    const properties = getProperties(liElements);

    //полное описание
    const descriptionDiv = document.querySelector('.description');
    const temp = document.createElement('div');
    temp.innerHTML = descriptionDiv.innerHTML;
    temp.querySelectorAll('*').forEach(el => {
        [...el.attributes].forEach(attr => el.removeAttribute(attr.name));
    });
    const fullDescription = temp.innerHTML.trim();

    // Массив дополнительных товаров
    const suggestedProduct = document.querySelectorAll('.suggested article');
    const product = getProduct(suggestedProduct);

    //Массив обзоров
    const reviews = document.querySelectorAll('.reviews article');
    const reviewsList = getReviews(reviews);

    return {
        meta: {
            title: title,
            description: description,
            keywords: keyWords,
            language: lang,
            opengraph: og
        },
        product: {
            id: productId,
            name: productTitle,
            isLiked: likeStatus,
            tags: tagObject,
            price: priceWithDiscount,
            oldPrice: priceWithoutDiscount,
            discount: discount,
            discountPercent: discountPercent,
            currency: currency,
            properties: properties,
            description: fullDescription,
            images: imagesArray,
        },
        suggested: product,
        reviews: reviewsList
    };

    
}

window.parsePage = parsePage;