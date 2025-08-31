const submitButton = document.getElementById('submit');
        const blogTitleInput = document.getElementById('blog-title');
        const blogContentInput = document.getElementById('blog-content');
        const postsContainer = document.getElementById('posts-container');
        const searchInput = document.getElementById('search-input');
        const clearSearchBtn = document.getElementById('clear-search');
        const searchResults = document.getElementById('search-results');
        let blogPosts = [];
        let isSearching = false;

        function formatDate(date) {
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        function highlightSearchTerm(text, searchTerm) {
            if (!searchTerm) return text;
            const regex = new RegExp(`(${searchTerm})`, 'gi');
            return text.replace(regex, '<span class="search-highlight">$1</span>');
        }

        function createBlogPost(title, content, date, isSearchResult = false, searchTerm = '') {
            const blogPost = document.createElement('div');
            blogPost.className = 'blog-post fade-in';
            
            const displayTitle = isSearchResult ? highlightSearchTerm(title, searchTerm) : title;
            const displayContent = isSearchResult ? highlightSearchTerm(content, searchTerm) : content;
            
            blogPost.innerHTML = `
                <div class="blog-post-meta">
                    <span class="blog-post-date">${formatDate(date)}</span>
                </div>
                <h3 class="blog-post-title">${displayTitle}</h3>
                <p class="blog-post-content">${displayContent}</p>
                <button class="delete-btn">🗑️ Delete</button>
            `;

            const deleteBtn = blogPost.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => {
                blogPost.classList.add('slide-out');
                setTimeout(() => {
                    if (blogPost.parentNode) {
                        blogPost.parentNode.removeChild(blogPost);
                        // Remove from array
                        const index = blogPosts.findIndex(post => 
                            post.title === title && post.content === content && post.date.getTime() === date.getTime()
                        );
                        if (index > -1) {
                            blogPosts.splice(index, 1);
                        }
                        updateEmptyState();
                        // Refresh search results if currently searching
                        if (isSearching) {
                            performSearch(searchInput.value);
                        }
                    }
                }, 300);
            });

            return blogPost;
        }

        function updateEmptyState() {
            const emptyState = postsContainer.querySelector('.empty-state');
            if (blogPosts.length === 0 && !emptyState && !isSearching) {
                const emptyDiv = document.createElement('div');
                emptyDiv.className = 'empty-state fade-in';
                emptyDiv.innerHTML = `
                    <div class="empty-state-icon">📄</div>
                    <p>No blog posts yet. Create your first post above!</p>
                `;
                postsContainer.appendChild(emptyDiv);
            } else if ((blogPosts.length > 0 || isSearching) && emptyState) {
                emptyState.remove();
            }
        }

        function performSearch(searchTerm) {
            const trimmedSearch = searchTerm.trim().toLowerCase();
            
            if (!trimmedSearch) {
                showAllPosts();
                return;
            }

            isSearching = true;
            clearSearchBtn.classList.add('show');

            const filteredPosts = blogPosts.filter(post => 
                post.title.toLowerCase().includes(trimmedSearch) || 
                post.content.toLowerCase().includes(trimmedSearch)
            );

            // Clear current posts
            postsContainer.innerHTML = '';

            if (filteredPosts.length > 0) {
                const resultCount = document.createElement('div');
                resultCount.className = 'result-count fade-in';
                resultCount.textContent = `Found ${filteredPosts.length} post${filteredPosts.length !== 1 ? 's' : ''} matching "${searchTerm}"`;
                postsContainer.appendChild(resultCount);
                
                postsContainer.classList.add('search-active');

                filteredPosts.forEach(post => {
                    const blogPost = createBlogPost(post.title, post.content, post.date, true, trimmedSearch);
                    postsContainer.appendChild(blogPost);
                });
            } else {
                const noResults = document.createElement('div');
                noResults.className = 'no-search-results fade-in';
                noResults.innerHTML = `
                    <div class="empty-state-icon">🔍</div>
                    <p><strong>No posts found matching "${searchTerm}"</strong></p>
                    <p style="margin-top: 10px; font-size: 0.9rem; color: #999;">Try different keywords or check your spelling</p>
                `;
                postsContainer.appendChild(noResults);
            }
        }

        function showAllPosts() {
            isSearching = false;
            clearSearchBtn.classList.remove('show');
            postsContainer.innerHTML = '';
            postsContainer.classList.remove('search-active');

            if (blogPosts.length === 0) {
                updateEmptyState();
            } else {
                blogPosts.forEach(post => {
                    const blogPost = createBlogPost(post.title, post.content, post.date);
                    postsContainer.appendChild(blogPost);
                });
            }
        }

        function validateForm() {
            const title = blogTitleInput.value.trim();
            const content = blogContentInput.value.trim();
            
            if (!title || !content) {
                return false;
            }
            
            if (title.length > 100) {
                alert('Title must be 100 characters or less');
                return false;
            }
            
            return true;
        }

        // Search functionality
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value;
            if (searchTerm.length === 0) {
                showAllPosts();
            } else {
                // Debounce search for better performance
                clearTimeout(searchInput.searchTimeout);
                searchInput.searchTimeout = setTimeout(() => {
                    performSearch(searchTerm);
                }, 300);
            }
        });

        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            showAllPosts();
            searchInput.focus();
        });

        // Handle search with Enter key
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch(searchInput.value);
            }
        });

        submitButton.addEventListener('click', () => {
            if (!validateForm()) {
                if (!blogTitleInput.value.trim()) {
                    blogTitleInput.focus();
                    alert('Please enter a title for your blog post');
                } else if (!blogContentInput.value.trim()) {
                    blogContentInput.focus();
                    alert('Please enter some content for your blog post');
                }
                return;
            }

            const title = blogTitleInput.value.trim();
            const content = blogContentInput.value.trim();
            const date = new Date();

            // Add to array for tracking
            blogPosts.unshift({ title, content, date });

            // Clear form
            blogTitleInput.value = '';
            blogContentInput.value = '';
            blogTitleInput.focus();

            // Show success feedback
            submitButton.textContent = '✅ Published!';
            submitButton.disabled = true;
            setTimeout(() => {
                submitButton.textContent = '✍️ Publish Post';
                submitButton.disabled = false;
            }, 1500);

            // Refresh the display
            if (isSearching && searchInput.value.trim()) {
                performSearch(searchInput.value);
            } else {
                showAllPosts();
            }
        });

        // Enable form submission with Enter key (Ctrl+Enter for textarea)
        blogTitleInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                blogContentInput.focus();
            }
        });

        blogContentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                if (validateForm()) {
                    submitButton.click();
                }
            }
        });

        // Auto-resize textarea
        blogContentInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });

        // Character counter for title
        const titleCounter = document.createElement('div');
        titleCounter.style.cssText = 'font-size: 0.8rem; color: #999; text-align: right; margin-top: 5px;';
        blogTitleInput.parentNode.appendChild(titleCounter);

        blogTitleInput.addEventListener('input', () => {
            const remaining = 100 - blogTitleInput.value.length;
            titleCounter.textContent = `${remaining} characters remaining`;
            titleCounter.style.color = remaining < 20 ? '#ff4757' : '#999';
        });

        // Initialize character counter and empty state
        titleCounter.textContent = '100 characters remaining';
        updateEmptyState();

        // Focus on title input when page loads
        window.addEventListener('load', () => {
            blogTitleInput.focus();
        });