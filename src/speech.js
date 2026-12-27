const params=new URLSearchParams(location.search);
document.documentElement.lang=params.get('speech') || 'zh';
document.querySelector('main').className=params.get('side');
document.querySelector('strong').textContent=params.get('zh');
