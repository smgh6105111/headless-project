const GET_SINGLE_POST_QUERY = `
  query GetPostBySlug($id: ID!) {
    post(id: $id, idType: SLUG) {
      title
      content
      date
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
      categories {
        nodes {
          name
        }
      }
    }
  }
`;

async function getPost(slug) {
  const res = await fetch(process.env.WORDPRESS_GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: GET_SINGLE_POST_QUERY,
      variables: { id: slug }, // We pass the slug as a variable
    }),
  });

  const json = await res.json();
  return json.data.post;
}

// The 'params' prop is automatically passed by Next.js for dynamic routes
export default async function PostPage({ params }) {
  const { slug } = await params; // In Next.js 15, params is a promise
  const post = await getPost(slug);

  if (!post) {
    return <div>Post not found!</div>;
  }

  return (
    // Inside your PostPage component...
    <article style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      {post.featuredImage?.node?.sourceUrl && (
        <img
          src={post.featuredImage.node.sourceUrl}
          alt={post.featuredImage.node.altText || ""}
          style={{ width: "100%", borderRadius: "12px" }}
        />
      )}

      <h1 dangerouslySetInnerHTML={{ __html: post.title }} />

      <div style={{ margin: "1rem 0", color: "#666" }}>
        {new Date(post.date).toLocaleDateString()} |
        {post.categories?.nodes.length > 0 &&
          ` | ${post.categories.nodes[0].name}`}
      </div>

      <hr />
      <div dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
}
