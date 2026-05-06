import templates from './templates.js';

class Gallery {
  constructor() {
    this.slideshow = document.getElementById('slideshow');
    this.slidesDiv = document.getElementById('slides');
    this.infoDiv = document.getElementById('information');
    this.commentsList = document.querySelector('#comments ul');
    this.prevButton = this.slideshow.querySelector('a.prev');
    this.nextButton = this.slideshow.querySelector('a.next');
    this.form = document.querySelector('form');
  }

  bind() {
    this.prevButton.addEventListener('click', this.prevSlide.bind(this));
    this.nextButton.addEventListener('click', this.nextSlide.bind(this));
    this.infoDiv.addEventListener('click', this.handleLike.bind(this));
    this.form.addEventListener('submit', this.handleFormSubmit.bind(this));
  }

  async handleFormSubmit(event) {
    event.preventDefault();
    let form = event.target;
    let href = form.getAttribute('action');
    let method = form.getAttribute('method');
    let data = new FormData(form);
    let currentSlideId = this.currentSlide.getAttribute('data-id');
    data.set('photo_id', currentSlideId);

    let response = await fetch(href, {
      method: method,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      },
      body: new URLSearchParams([...data]),
    })

    let json = await response.json();
    this.renderNewComment(json);
    form.reset();
  }

  renderNewComment(comment) {
    this.commentsList.insertAdjacentHTML('beforeend', templates.comment(comment));
  }

  async handleLike(event) {
    event.preventDefault();
    if (!event.target.classList.contains('like')) return;

    const button = event.target;
    let dataId = Number(button.getAttribute('data-id'));
    let buttonType = button.getAttribute('data-property');

    const data = { photo_id: dataId };
    const response = await fetch('/photos/like', {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    let json = await response.json();
    let newTotal = json.total;
    event.target.textContent = button.text.replace(/\d+/, newTotal);

    let updatedPhoto = this.photos.find(photo => photo.id === dataId);
    updatedPhoto[buttonType] = newTotal;
  }

  prevSlide(event) {
    event.preventDefault();
    let prev = this.currentSlide.previousElementSibling || this.lastSlide;
    this.changeSlide(prev);
  }

  nextSlide(event) {
    event.preventDefault();
    let next = this.currentSlide.nextElementSibling || this.firstSlide;
    this.changeSlide(next);
  }

  changeSlide(newSlide) {
    this.fadeOut(this.currentSlide);
    this.fadeIn(newSlide);
    this.renderPhotoContent(newSlide.getAttribute('data-id'));
    this.currentSlide = newSlide;
  }

  fadeOut(slide) {
    slide.classList.add('hide');
    slide.classList.remove('show');
  }

  fadeIn(slide) {
    slide.classList.add('show');
    slide.classList.remove('hide');
  }

  async renderPhotoContent(id) {
    this.renderPhotoInformation(Number(id));
    let comments = await this.fetchComments(id);
    this.renderComments(comments);
  }

  async fetchPhotos() {
    let response = await fetch('/photos');
    return response.json();
  }

  async fetchComments(id) {
    let response = await fetch(`/comments?photo_id=${id}`);
    return response.json();
  }

  renderPhotos() {
    this.slidesDiv.innerHTML = templates.photos(this.photos);
  }

  renderPhotoInformation(id) {
    let photo = this.photos.find(item => item.id === id);
    this.infoDiv.innerHTML = templates.photoInformation(photo);
  }

  renderComments(comments) {
    this.commentsList.innerHTML = templates.comments(comments);
  }

  async init() {
    this.photos = await this.fetchPhotos();
    let activePhotoId = this.photos[0].id;

    this.renderPhotos();

    let slides = this.slideshow.querySelectorAll('figure');
    this.firstSlide = slides[0];
    this.lastSlide = slides[slides.length - 1];
    this.currentSlide = this.firstSlide;

    this.renderPhotoInformation(activePhotoId);

    this.likeButton = this.infoDiv.querySelector('a.like');
    this.favoriteButton = this.infoDiv.querySelector('a.favorite');
    this.bind();

    let comments = await this.fetchComments(activePhotoId);
    this.renderComments(comments);
  }
}

const gallery = new Gallery();
gallery.init();
