import { Flex, Tag } from "antd";
import { Link } from "react-router";
import { paths } from "../routes/paths";
import { colors } from "../theme";

export function CategoryTags({
  categories,
}: {
  categories: { id: number; name: string }[];
}) {
  return (
    <Flex wrap gap={6}>
      {categories.map((category) => (
        <Link key={category.id} to={`${paths.home}?categoria=${category.id}`}>
          <Tag
            style={{
              margin: 0,
              borderRadius: 999,
              borderColor: colors.khaki,
              background: colors.sand,
              color: colors.text,
              fontWeight: 600,
            }}
          >
            {category.name}
          </Tag>
        </Link>
      ))}
    </Flex>
  );
}
