document.getElementById('search').addEventListener('click', async () => {
  const q = document.getElementById('query').value.trim();
  if(!q) return alert('Enter a job title');
  const date = document.getElementById('datePosted').value;
  // Construct LinkedIn search URL (basic)
  const url = `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(q)}${date ? '&f_TPR=' + date : ''}`;
  // Open in new tab
  chrome.tabs.create({ url });
});
