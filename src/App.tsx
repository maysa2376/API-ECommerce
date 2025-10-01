import { useState, useEffect } from 'react'
import './App.css'

interface Product {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
  rating: {
    rate: number
    count: number
  }
}

interface User {
  id: number
  email: string
  username: string
  password: string
  name: {
    firstname: string
    lastname: string
  }
}

interface CartItem {
  product: Product
  quantity: number
}

type AppView = 'login' | 'catalog' | 'product-details'

function App() {
  const [currentView, setCurrentView] = useState<AppView>('login')
  const [user, setUser] = useState<User | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loginData, setLoginData] = useState({
    username: '',
    password: ''
  })
  const [darkMode, setDarkMode] = useState(false)

  // Carregar tema do localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode')
    if (savedTheme) {
      setDarkMode(JSON.parse(savedTheme))
    }
  }, [])

  // Aplicar tema ao body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode')
    } else {
      document.body.classList.remove('dark-mode')
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
  }, [darkMode])

  // Carregar produtos
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('https://fakestoreapi.com/products')
        if (!response.ok) {
          throw new Error('Erro ao carregar produtos')
        }
        const data = await response.json()
        setProducts(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro desconhecido')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // Login do usuário
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      if (loginData.username === 'maysa' && loginData.password === '123') {
        const response = await fetch('https://fakestoreapi.com/users/1')
        const userData = await response.json()
        
        const loggedInUser: User = {
          ...userData,
          username: 'maysa',
          name: {
            firstname: 'Maysa',
            lastname: 'Usuario'
          }
        }
        
        setUser(loggedInUser)
        setCurrentView('catalog')
        setError(null)
      } else {
        const response = await fetch('https://fakestoreapi.com/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: loginData.username,
            password: loginData.password
          })
        })

        if (!response.ok) {
          throw new Error('Credenciais inválidas')
        }

        const token = await response.json()
        const userResponse = await fetch('https://fakestoreapi.com/users/1')
        const userData = await userResponse.json()
        
        setUser(userData)
        setCurrentView('catalog')
        setError(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro no login')
    } finally {
      setLoading(false)
    }
  }

  // Logout
  const handleLogout = () => {
    setUser(null)
    setCart([])
    setCurrentView('login')
    setLoginData({ username: '', password: '' })
  }

  // Adicionar produto ao carrinho
  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id)
      
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      } else {
        return [...prevCart, { product, quantity: 1 }]
      }
    })
  }

  // Remover produto do carrinho
  const removeFromCart = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId))
  }

  // Navegar para detalhes do produto
  const goToProductDetails = (product: Product) => {
    setSelectedProduct(product)
    setCurrentView('product-details')
  }

  // Toggle tema
  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
  }

  // Renderizar estrelas
  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push('⭐')
      } else {
        stars.push('☆')
      }
    }

    return stars.join('')
  }

  // Tela de Login
  if (currentView === 'login') {
    return (
      <div className="login-container">
        <div className="theme-toggle-container">
          <button 
            className="theme-toggle-btn"
            onClick={toggleDarkMode}
            title={darkMode ? 'Modo Claro' : 'Modo Escuro'}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
        
        <div className="login-form">
          <h1>🛍️ FakeStore</h1>
          <p>Faça login para acessar o catálogo</p>
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Usuário:</label>
              <input
                type="text"
                value={loginData.username}
                onChange={(e) => setLoginData(prev => ({
                  ...prev,
                  username: e.target.value
                }))}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Senha:</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData(prev => ({
                  ...prev,
                  password: e.target.value
                }))}
                required
              />
            </div>

            <div className="demo-credentials">
              <p><strong>Credenciais de demonstração:</strong></p>
              <p>Usuário: maysa | Senha: 123</p>
            </div>

            {error && <div className="error-message">{error}</div>}
            
            <button type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Tela de Detalhes do Produto
  if (currentView === 'product-details' && selectedProduct) {
    return (
      <div className="app">
        <header className="header">
          <div className="header-content">
            <h1>🛍️ FakeStore</h1>
            <div className="user-info">
              <span>Olá, {user?.name?.firstname}!</span>
              <div className="header-actions">
                <button 
                  className="theme-toggle-btn header-btn"
                  onClick={toggleDarkMode}
                  title={darkMode ? 'Modo Claro' : 'Modo Escuro'}
                >
                  {darkMode ? '☀️' : '🌙'}
                </button>
                <button 
                  className="cart-button header-btn"
                  onClick={() => setCurrentView('catalog')}
                >
                  Voltar ao Catálogo
                </button>
                <button onClick={handleLogout} className="logout-btn header-btn">
                  Sair
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="product-details">
          <div className="product-detail-card">
            <div className="product-detail-image">
              <img src={selectedProduct.image} alt={selectedProduct.title} />
            </div>
            <div className="product-detail-info">
              <h2>{selectedProduct.title}</h2>
              <p className="product-category">{selectedProduct.category}</p>
              <p className="product-description">{selectedProduct.description}</p>
              
              <div className="product-rating">
                <span className="stars">{renderStars(selectedProduct.rating.rate)}</span>
                <span className="rating-text">
                  ({selectedProduct.rating.rate.toFixed(1)} • {selectedProduct.rating.count} avaliações)
                </span>
              </div>
              
              <div className="product-price">
                R$ {selectedProduct.price.toFixed(2)}
              </div>
              
              <button 
                className="add-to-cart-btn"
                onClick={() => addToCart(selectedProduct)}
              >
                Adicionar ao Carrinho
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Tela Principal - Catálogo
  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🛍️ FakeStore</h1>
          <div className="user-info">
            <span>Olá, {user?.name?.firstname}!</span>
            <div className="header-actions">
              <button 
                className="theme-toggle-btn header-btn"
                onClick={toggleDarkMode}
                title={darkMode ? 'Modo Claro' : 'Modo Escuro'}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
              <div className="cart-summary">
                <button 
                  className="cart-button header-btn"
                  onClick={() => {
                    alert(`Carrinho com ${cart.length} itens`)
                  }}
                >
                  Carrinho ({cart.reduce((total, item) => total + item.quantity, 0)})
                </button>
              </div>
              <button onClick={handleLogout} className="logout-btn header-btn">
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Carrinho */}
      {cart.length > 0 && (
        <div className="cart-section">
          <h2>🛒 Seu Carrinho</h2>
          <div className="cart-items">
            {cart.map(item => (
              <div 
                key={item.product.id} 
                className="cart-item"
                onClick={() => goToProductDetails(item.product)}
              >
                <img src={item.product.image} alt={item.product.title} />
                <div className="cart-item-info">
                  <h4>{item.product.title}</h4>
                  <p>Quantidade: {item.quantity}</p>
                  <p>R$ {(item.product.price * item.quantity).toFixed(2)}</p>
                </div>
                <button 
                  className="remove-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFromCart(item.product.id)
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Catálogo de Produtos */}
      <div className="catalog-section">
        <h2>📦 Catálogo de Produtos</h2>
        
        {loading ? (
          <div className="loading">
            <h2>Carregando produtos...</h2>
          </div>
        ) : error ? (
          <div className="error">
            <h2>Erro: {error}</h2>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <div 
                  className="product-image"
                  onClick={() => goToProductDetails(product)}
                >
                  <img src={product.image} alt={product.title} />
                </div>
                <div className="product-info">
                  <h3 
                    className="product-title"
                    onClick={() => goToProductDetails(product)}
                  >
                    {product.title}
                  </h3>
                  <p className="product-category">{product.category}</p>
                  <div className="product-rating">
                    <span className="stars">{renderStars(product.rating.rate)}</span>
                    <span className="rating-text">
                      ({product.rating.rate.toFixed(1)} • {product.rating.count} avaliações)
                    </span>
                  </div>
                  <div className="product-price">
                    R$ {product.price.toFixed(2)}
                  </div>
                  <button 
                    className="add-to-cart-btn"
                    onClick={() => addToCart(product)}
                  >
                    Adicionar ao Carrinho
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App