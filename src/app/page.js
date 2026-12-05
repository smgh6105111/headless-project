import Link from "next/link";

// 1. Define the GraphQL Query
const GET_POSTS_QUERY = `
  query GetAllPosts {
    posts {
      nodes {
        id
        title
        excerpt
        slug
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        categories {
          nodes {
            name
            slug
          }
        }
      }
    }
  }
`;

async function getPosts() {
  const res = await fetch(process.env.WORDPRESS_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: GET_POSTS_QUERY,
    }),
    // Next.js caching: revalidate every 60 seconds
    next: { revalidate: 60 },
  });

  const json = await res.json();

  if (json.errors) {
    console.error(json.errors);
    throw new Error("Failed to fetch posts from GraphQL");
  }

  // In GraphQL, the data is nested inside 'data'
  return json.data.posts.nodes;
}

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Headless WordPress with GraphQL</h1>
      <hr />
      <ul style={{ listStyle: "none", padding: 0 }}>
        {posts.map((post) => (
          <li
            key={post.id}
            style={{
              marginBottom: "30px",
              borderBottom: "1px solid #eee",
              paddingBottom: "20px",
            }}
          >
            {/* Show Featured Image if it exists */}
            {post.featuredImage?.node?.sourceUrl && (
              <img
                src={post.featuredImage.node.sourceUrl}
                alt={post.featuredImage.node.altText || "Post image"}
                style={{
                  width: "100%",
                  maxHeight: "300px",
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
              />
            )}

            <Link
              href={`/posts/${post.slug}`}
              style={{ textDecoration: "none", color: "blue" }}
            >
              <h2 dangerouslySetInnerHTML={{ __html: post.title }} />
            </Link>

            {/* Show Category tag */}
            {post.categories?.nodes.length > 0 && (
              <span
                style={{
                  fontSize: "0.8rem",
                  background: "#f0f0f0",
                  padding: "2px 8px",
                  borderRadius: "4px",
                }}
              >
                {post.categories.nodes[0].name}
              </span>
            )}

            <div dangerouslySetInnerHTML={{ __html: post.excerpt }} />
          </li>
        ))}
      </ul>
    </main>
  );
}
